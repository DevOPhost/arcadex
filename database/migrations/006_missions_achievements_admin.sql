alter table public.profiles
  add column if not exists status text not null default 'active';

alter table public.profiles
  drop constraint if exists profiles_status_check;

alter table public.profiles
  add constraint profiles_status_check check (status in ('active', 'blocked'));

alter table public.missions
  drop constraint if exists missions_frequency_check;

alter table public.missions
  add constraint missions_frequency_check check (frequency in ('daily', 'weekly', 'seasonal', 'fixed'));

alter table public.missions
  add column if not exists requirement_type text not null default 'total_matches',
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz;

alter table public.missions
  drop constraint if exists missions_requirement_type_check;

alter table public.missions
  add constraint missions_requirement_type_check check (
    requirement_type in (
      'total_matches',
      'game_matches',
      'win_matches',
      'score_sum',
      'score_at_least',
      'distinct_games',
      'distinct_days'
    )
  );

alter table public.user_missions
  add column if not exists metadata jsonb not null default '{}'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists user_missions_set_updated_at on public.user_missions;
create trigger user_missions_set_updated_at before update on public.user_missions
for each row execute function public.set_updated_at();

alter table public.achievements
  add column if not exists requirement_type text not null default 'match_count',
  add column if not exists requirement_value integer not null default 1,
  add column if not exists game_id text references public.games(id) on delete set null;

alter table public.achievements
  drop constraint if exists achievements_requirement_value_check;

alter table public.achievements
  add constraint achievements_requirement_value_check check (requirement_value > 0);

alter table public.achievements
  drop constraint if exists achievements_requirement_type_check;

alter table public.achievements
  add constraint achievements_requirement_type_check check (
    requirement_type in (
      'first_win',
      'win_count',
      'game_win_count',
      'match_count',
      'game_match_count',
      'score_at_least',
      'score_at_most',
      'level_at_least',
      'inventory_count',
      'new_record'
    )
  );

create or replace function public.arcadex_mission_period(
  p_frequency text,
  p_reference timestamptz default now()
)
returns table (period_starts_at timestamptz, period_ends_at timestamptz)
language sql
stable
as $$
  select
    case
      when p_frequency = 'daily' then date_trunc('day', p_reference)
      when p_frequency = 'weekly' then date_trunc('week', p_reference)
      when p_frequency = 'seasonal' then date_trunc('quarter', p_reference)
      else '1970-01-01 00:00:00+00'::timestamptz
    end as period_starts_at,
    case
      when p_frequency = 'daily' then date_trunc('day', p_reference) + interval '1 day'
      when p_frequency = 'weekly' then date_trunc('week', p_reference) + interval '1 week'
      when p_frequency = 'seasonal' then date_trunc('quarter', p_reference) + interval '3 months'
      else '9999-12-31 00:00:00+00'::timestamptz
    end as period_ends_at;
$$;

create or replace function public.ensure_user_missions_for(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_user_id is null then
    raise exception 'Usuario invalido.';
  end if;

  insert into public.profiles (id)
  values (p_user_id)
  on conflict (id) do nothing;

  insert into public.user_missions (
    user_id,
    mission_id,
    period_starts_at,
    period_ends_at,
    metadata
  )
  select
    p_user_id,
    mission.id,
    period.period_starts_at,
    period.period_ends_at,
    '{}'::jsonb
  from public.missions mission
  cross join lateral public.arcadex_mission_period(mission.frequency, now()) period
  where mission.active = true
    and now() >= coalesce(mission.starts_at, '-infinity'::timestamptz)
    and now() < coalesce(mission.ends_at, 'infinity'::timestamptz)
  on conflict (user_id, mission_id, period_starts_at) do nothing;
end;
$$;

create or replace function public.ensure_user_missions()
returns table (
  user_mission_id uuid,
  mission_id text,
  title text,
  description text,
  frequency text,
  requirement_type text,
  target_value integer,
  progress integer,
  reward_xp integer,
  reward_x_coins integer,
  game_id text,
  claimed_at timestamptz,
  period_starts_at timestamptz,
  period_ends_at timestamptz,
  metadata jsonb
)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  perform public.ensure_user_missions_for(current_user_id);

  return query
    select
      user_mission.id,
      mission.id,
      mission.title,
      mission.description,
      mission.frequency,
      mission.requirement_type,
      mission.target_value,
      user_mission.progress,
      mission.reward_xp,
      mission.reward_x_coins,
      mission.game_id,
      user_mission.claimed_at,
      user_mission.period_starts_at,
      user_mission.period_ends_at,
      user_mission.metadata
    from public.user_missions user_mission
    join public.missions mission on mission.id = user_mission.mission_id
    where user_mission.user_id = current_user_id
      and mission.active = true
      and now() >= user_mission.period_starts_at
      and now() < user_mission.period_ends_at
    order by
      case mission.frequency when 'daily' then 1 when 'weekly' then 2 when 'seasonal' then 3 else 4 end,
      mission.created_at asc;
end;
$$;

create or replace function public.update_missions_after_match(
  p_user_id uuid,
  p_game_id text,
  p_score_value integer,
  p_result text,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission_state record;
  delta integer;
  next_progress integer;
  next_metadata jsonb;
  changed jsonb := '[]'::jsonb;
  score_threshold integer;
  day_key text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD');
begin
  if p_user_id is null then
    return changed;
  end if;

  perform public.ensure_user_missions_for(p_user_id);

  for mission_state in
    select
      user_mission.id as user_mission_id,
      user_mission.progress,
      user_mission.claimed_at,
      user_mission.metadata as state_metadata,
      mission.id as mission_id,
      mission.title,
      mission.frequency,
      mission.requirement_type,
      mission.target_value,
      mission.game_id,
      mission.metadata as mission_metadata
    from public.user_missions user_mission
    join public.missions mission on mission.id = user_mission.mission_id
    where user_mission.user_id = p_user_id
      and mission.active = true
      and now() >= user_mission.period_starts_at
      and now() < user_mission.period_ends_at
      and user_mission.claimed_at is null
  loop
    delta := 0;
    next_metadata := coalesce(mission_state.state_metadata, '{}'::jsonb);

    if mission_state.game_id is not null and mission_state.game_id <> p_game_id then
      continue;
    end if;

    if mission_state.progress >= mission_state.target_value then
      continue;
    end if;

    if mission_state.requirement_type in ('total_matches', 'game_matches') then
      delta := 1;
    elsif mission_state.requirement_type = 'win_matches' and p_result = 'win' then
      delta := 1;
    elsif mission_state.requirement_type = 'score_sum' then
      delta := greatest(coalesce(p_score_value, 0), 0);
    elsif mission_state.requirement_type = 'score_at_least' then
      score_threshold := coalesce((mission_state.mission_metadata->>'score_threshold')::integer, mission_state.target_value);
      if p_score_value >= score_threshold then
        delta := 1;
      end if;
    elsif mission_state.requirement_type = 'distinct_games' then
      if not coalesce(next_metadata->'games', '[]'::jsonb) ? p_game_id then
        next_metadata := jsonb_set(
          next_metadata,
          '{games}',
          coalesce(next_metadata->'games', '[]'::jsonb) || jsonb_build_array(p_game_id),
          true
        );
        delta := 1;
      end if;
    elsif mission_state.requirement_type = 'distinct_days' then
      if not coalesce(next_metadata->'days', '[]'::jsonb) ? day_key then
        next_metadata := jsonb_set(
          next_metadata,
          '{days}',
          coalesce(next_metadata->'days', '[]'::jsonb) || jsonb_build_array(day_key),
          true
        );
        delta := 1;
      end if;
    end if;

    if delta > 0 then
      next_progress := least(mission_state.target_value, mission_state.progress + delta);

      update public.user_missions
      set
        progress = next_progress,
        metadata = next_metadata
      where id = mission_state.user_mission_id;

      changed := changed || jsonb_build_array(jsonb_build_object(
        'missionId', mission_state.mission_id,
        'title', mission_state.title,
        'progress', next_progress,
        'target', mission_state.target_value,
        'completed', next_progress >= mission_state.target_value
      ));
    end if;
  end loop;

  return changed;
end;
$$;

create or replace function public.check_achievements_after_match(
  p_user_id uuid,
  p_game_id text default null,
  p_score_value integer default 0,
  p_result text default null,
  p_is_new_record boolean default false,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  achievement_state record;
  qualifies boolean;
  current_value integer;
  unlocked_at_value timestamptz;
  unlocked jsonb := '[]'::jsonb;
begin
  if p_user_id is null then
    return unlocked;
  end if;

  for achievement_state in
    select achievement.*
    from public.achievements achievement
    where achievement.active = true
      and not exists (
        select 1
        from public.user_achievements user_achievement
        where user_achievement.user_id = p_user_id
          and user_achievement.achievement_id = achievement.id
      )
    order by achievement.created_at asc
  loop
    qualifies := false;
    current_value := 0;
    unlocked_at_value := null;

    if achievement_state.game_id is not null and achievement_state.game_id <> coalesce(p_game_id, '') then
      continue;
    end if;

    if achievement_state.requirement_type = 'first_win' then
      qualifies := p_result = 'win';
    elsif achievement_state.requirement_type = 'new_record' then
      qualifies := p_is_new_record;
    elsif achievement_state.requirement_type = 'score_at_least' then
      qualifies := p_game_id is not null and p_score_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'score_at_most' then
      qualifies := p_game_id is not null and p_score_value > 0 and p_score_value <= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'match_count' then
      select count(*)::integer into current_value
      from public.matches
      where user_id = p_user_id;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'game_match_count' then
      select count(*)::integer into current_value
      from public.matches
      where user_id = p_user_id and game_id = achievement_state.game_id;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'win_count' then
      select coalesce(sum(wins), 0)::integer into current_value
      from public.user_game_records
      where user_id = p_user_id;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'game_win_count' then
      select coalesce(wins, 0)::integer into current_value
      from public.user_game_records
      where user_id = p_user_id and game_id = achievement_state.game_id;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'level_at_least' then
      select coalesce(level, 1)::integer into current_value
      from public.profiles
      where id = p_user_id;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'inventory_count' then
      select count(*)::integer into current_value
      from public.user_inventory
      where user_id = p_user_id;
      qualifies := current_value >= achievement_state.requirement_value;
    end if;

    if qualifies then
      insert into public.user_achievements (user_id, achievement_id)
      values (p_user_id, achievement_state.id)
      on conflict do nothing
      returning unlocked_at into unlocked_at_value;

      if unlocked_at_value is not null then
        unlocked := unlocked || jsonb_build_array(jsonb_build_object(
          'id', achievement_state.id,
          'title', achievement_state.title,
          'description', achievement_state.description,
          'rarity', achievement_state.rarity,
          'unlockedAt', unlocked_at_value
        ));
      end if;
    end if;
  end loop;

  return unlocked;
end;
$$;

create or replace function public.claim_mission(p_mission_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  mission_row public.missions%rowtype;
  mission_state public.user_missions%rowtype;
  saved_profile public.profiles%rowtype;
  unlocked jsonb := '[]'::jsonb;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  perform public.ensure_user_missions_for(current_user_id);

  select * into mission_row
  from public.missions
  where id = p_mission_id and active = true;

  if not found then
    raise exception 'Missao nao encontrada ou inativa.';
  end if;

  select user_mission.* into mission_state
  from public.user_missions user_mission
  where user_mission.user_id = current_user_id
    and user_mission.mission_id = p_mission_id
    and now() >= user_mission.period_starts_at
    and now() < user_mission.period_ends_at
  order by user_mission.period_starts_at desc
  limit 1
  for update;

  if not found then
    raise exception 'Missao indisponivel neste periodo.';
  end if;

  if mission_state.claimed_at is not null then
    raise exception 'Missao ja resgatada.';
  end if;

  if mission_state.progress < mission_row.target_value then
    raise exception 'Missao ainda nao concluida.';
  end if;

  update public.user_missions
  set claimed_at = now()
  where id = mission_state.id
  returning * into mission_state;

  update public.profiles
  set
    xp = xp + mission_row.reward_xp,
    level = public.arcadex_level_for_xp(xp + mission_row.reward_xp),
    x_coins = x_coins + mission_row.reward_x_coins,
    updated_at = now()
  where id = current_user_id
  returning * into saved_profile;

  if mission_row.reward_x_coins > 0 then
    insert into public.x_coin_transactions (user_id, amount, reason, metadata)
    values (
      current_user_id,
      mission_row.reward_x_coins,
      'mission_reward',
      jsonb_build_object('missionId', mission_row.id)
    );
  end if;

  unlocked := public.check_achievements_after_match(current_user_id);

  return jsonb_build_object(
    'missionId', mission_row.id,
    'claimedAt', mission_state.claimed_at,
    'xpGained', mission_row.reward_xp,
    'coinsGained', mission_row.reward_x_coins,
    'profile', to_jsonb(saved_profile),
    'unlockedAchievements', unlocked
  );
end;
$$;

create or replace function public.record_match(
  p_game_id text,
  p_score_value integer,
  p_score_unit text,
  p_result text default null,
  p_duration_ms integer default null,
  p_metadata jsonb default '{}'::jsonb,
  p_update_best boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  game_row public.games%rowtype;
  existing_record public.user_game_records%rowtype;
  had_existing_record boolean := false;
  had_best_record boolean := false;
  is_new_record boolean := false;
  next_best integer;
  next_wins integer := case when p_result = 'win' then 1 else 0 end;
  next_losses integer := case when p_result = 'loss' then 1 else 0 end;
  next_draws integer := case when p_result = 'draw' then 1 else 0 end;
  saved_match public.matches%rowtype;
  saved_record public.user_game_records%rowtype;
  profile_before public.profiles%rowtype;
  saved_profile public.profiles%rowtype;
  xp_gain integer;
  coins_gain integer;
  previous_level integer;
  missions_progress jsonb := '[]'::jsonb;
  unlocked_achievements jsonb := '[]'::jsonb;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  if p_score_value is null or p_score_value < 0 then
    raise exception 'Pontuacao invalida.';
  end if;

  if p_duration_ms is not null and p_duration_ms < 0 then
    raise exception 'Duracao invalida.';
  end if;

  if p_result is not null and p_result not in ('win', 'loss', 'draw', 'completed') then
    raise exception 'Resultado invalido.';
  end if;

  select * into game_row
  from public.games
  where id = p_game_id and active = true;

  if not found then
    raise exception 'Jogo nao encontrado ou inativo.';
  end if;

  if game_row.record_unit <> p_score_unit then
    raise exception 'Unidade de recorde incompativel.';
  end if;

  insert into public.profiles (id)
  values (current_user_id)
  on conflict (id) do nothing;

  select * into profile_before
  from public.profiles
  where id = current_user_id
  for update;

  previous_level := profile_before.level;

  insert into public.matches (user_id, game_id, score_value, score_unit, result, duration_ms, metadata)
  values (current_user_id, p_game_id, p_score_value, p_score_unit, p_result, p_duration_ms, coalesce(p_metadata, '{}'::jsonb))
  returning * into saved_match;

  select * into existing_record
  from public.user_game_records
  where user_id = current_user_id and game_id = p_game_id
  for update;

  had_existing_record := found;
  had_best_record := had_existing_record and existing_record.best_score_value > 0;

  is_new_record := p_update_best is true and (
    had_best_record is false
    or (game_row.record_mode = 'min' and p_score_value < existing_record.best_score_value)
    or (game_row.record_mode = 'max' and p_score_value > existing_record.best_score_value)
  );

  if had_existing_record then
    next_best := case
      when p_update_best is false then existing_record.best_score_value
      when had_best_record is false then p_score_value
      when game_row.record_mode = 'min' then least(existing_record.best_score_value, p_score_value)
      else greatest(existing_record.best_score_value, p_score_value)
    end;

    update public.user_game_records
    set
      best_score_value = next_best,
      record_unit = p_score_unit,
      matches_played = matches_played + 1,
      wins = wins + next_wins,
      losses = losses + next_losses,
      draws = draws + next_draws,
      updated_at = now()
    where id = existing_record.id
    returning * into saved_record;
  else
    insert into public.user_game_records (
      user_id, game_id, best_score_value, record_unit, matches_played, wins, losses, draws
    )
    values (
      current_user_id,
      p_game_id,
      case when p_update_best is false then 0 else p_score_value end,
      p_score_unit,
      1,
      next_wins,
      next_losses,
      next_draws
    )
    returning * into saved_record;
  end if;

  select rewards.xp_gained, rewards.coins_gained
  into xp_gain, coins_gain
  from public.arcadex_match_rewards(coalesce(p_result, 'completed'), is_new_record) rewards;

  update public.profiles
  set
    xp = xp + xp_gain,
    level = public.arcadex_level_for_xp(xp + xp_gain),
    x_coins = x_coins + coins_gain,
    updated_at = now()
  where id = current_user_id
  returning * into saved_profile;

  missions_progress := public.update_missions_after_match(
    current_user_id,
    p_game_id,
    p_score_value,
    coalesce(p_result, 'completed'),
    coalesce(p_metadata, '{}'::jsonb)
  );

  unlocked_achievements := public.check_achievements_after_match(
    current_user_id,
    p_game_id,
    p_score_value,
    coalesce(p_result, 'completed'),
    is_new_record,
    coalesce(p_metadata, '{}'::jsonb)
  );

  return jsonb_build_object(
    'match', to_jsonb(saved_match),
    'record', to_jsonb(saved_record),
    'isNewRecord', is_new_record,
    'xpGained', xp_gain,
    'coinsGained', coins_gain,
    'newLevel', saved_profile.level,
    'levelUp', saved_profile.level > previous_level,
    'profile', to_jsonb(saved_profile),
    'missionsProgress', missions_progress,
    'unlockedAchievements', unlocked_achievements
  );
end;
$$;

grant select on public.missions to anon, authenticated;
grant select on public.achievements to anon, authenticated;
grant select on public.user_missions to authenticated;
grant select on public.user_achievements to authenticated;
grant select on public.x_coin_transactions to authenticated;

grant all on public.missions to service_role;
grant all on public.user_missions to service_role;
grant all on public.achievements to service_role;
grant all on public.user_achievements to service_role;
grant all on public.admin_audit_logs to service_role;
grant all on public.profiles to service_role;
grant all on public.games to service_role;
grant all on public.shop_items to service_role;
grant all on public.roles to service_role;
grant all on public.user_roles to service_role;

grant execute on function public.arcadex_mission_period(text, timestamptz) to anon, authenticated, service_role;
grant execute on function public.ensure_user_missions_for(uuid) to service_role;
grant execute on function public.ensure_user_missions() to authenticated, service_role;
grant execute on function public.update_missions_after_match(uuid, text, integer, text, jsonb) to service_role;
grant execute on function public.check_achievements_after_match(uuid, text, integer, text, boolean, jsonb) to service_role;
grant execute on function public.claim_mission(text) to authenticated, service_role;
grant execute on function public.record_match(text, integer, text, text, integer, jsonb, boolean) to authenticated, service_role;
