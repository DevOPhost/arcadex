alter table public.matches
  add column if not exists validation_status text not null default 'accepted',
  add column if not exists security_flags jsonb not null default '[]'::jsonb,
  add column if not exists validation_notes text,
  add column if not exists invalidated_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists reviewed_at timestamptz;

alter table public.matches
  drop constraint if exists matches_validation_status_check;

alter table public.matches
  add constraint matches_validation_status_check check (
    validation_status in ('accepted', 'suspicious', 'rejected', 'invalidated')
  );

create table if not exists public.game_security_rules (
  game_id text primary key references public.games(id) on delete cascade,
  min_score_value integer not null default 0,
  max_score_value integer not null default 1000000,
  min_duration_ms integer,
  max_duration_ms integer,
  min_submission_interval_seconds integer not null default 3,
  max_submissions_per_hour integer not null default 120,
  max_same_score_per_hour integer not null default 20,
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists game_security_rules_set_updated_at on public.game_security_rules;
create trigger game_security_rules_set_updated_at before update on public.game_security_rules
for each row execute function public.set_updated_at();

create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  match_id uuid references public.matches(id) on delete set null,
  event_type text not null,
  severity text not null default 'medium',
  flags jsonb not null default '[]'::jsonb,
  details jsonb not null default '{}'::jsonb,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.game_security_rules enable row level security;
alter table public.security_events enable row level security;

drop policy if exists "game_security_rules_select_admin" on public.game_security_rules;
create policy "game_security_rules_select_admin" on public.game_security_rules
for select using (public.has_role('admin') or public.has_role('owner'));

drop policy if exists "security_events_select_admin" on public.security_events;
create policy "security_events_select_admin" on public.security_events
for select using (public.has_role('admin') or public.has_role('owner'));

create index if not exists matches_user_game_created_idx on public.matches (user_id, game_id, created_at desc);
create index if not exists matches_validation_idx on public.matches (validation_status, created_at desc);
create index if not exists matches_accepted_ranking_idx on public.matches (game_id, created_at desc, score_value)
where validation_status = 'accepted' and invalidated_at is null;
create index if not exists security_events_created_idx on public.security_events (created_at desc);
create index if not exists security_events_user_idx on public.security_events (user_id, created_at desc);

insert into public.game_security_rules (
  game_id,
  min_score_value,
  max_score_value,
  min_duration_ms,
  max_duration_ms,
  min_submission_interval_seconds,
  max_submissions_per_hour,
  max_same_score_per_hour,
  active,
  metadata
)
values
  ('jogo-da-velha-x', 0, 1, 500, 600000, 2, 120, 40, true, '{}'::jsonb),
  ('dama-elite', 0, 1, 2000, 1800000, 5, 80, 25, true, '{}'::jsonb),
  ('xadrez-rapido', 0, 200, 500, 900000, 2, 120, 30, true, '{}'::jsonb),
  ('forca-challenge', 0, 500, 1000, 900000, 2, 120, 30, true, '{}'::jsonb),
  ('memoria-quest', 0, 50000, 1000, 900000, 2, 120, 30, true, '{}'::jsonb),
  ('snake-neon', 0, 50000, 1000, 1200000, 2, 120, 30, true, '{}'::jsonb),
  ('2048-evolution', 0, 1000000, 1000, 1800000, 2, 120, 25, true, '{}'::jsonb),
  ('campo-minado-cyber', 1, 7200, 1000, 7200000, 2, 120, 30, true, '{}'::jsonb),
  ('lig4-turbo', 0, 1, 1000, 1200000, 2, 120, 40, true, '{}'::jsonb),
  ('batalha-naval-radar', 1, 300, 2000, 1800000, 5, 80, 25, true, '{}'::jsonb),
  ('quiz-battle', 0, 100000, 1000, 900000, 2, 120, 30, true, '{}'::jsonb),
  ('caca-palavras-rush', 1, 7200, 1000, 7200000, 2, 120, 30, true, '{}'::jsonb),
  ('pontinhos-arena', 0, 1, 1000, 1200000, 2, 120, 40, true, '{}'::jsonb),
  ('resta-um-journey', 1, 32, 1000, 1800000, 2, 120, 30, true, '{}'::jsonb),
  ('labirinto-diario', 1, 7200, 1000, 7200000, 2, 120, 30, true, '{}'::jsonb),
  ('palavra-secreta-x', 0, 500, 1000, 900000, 2, 120, 30, true, '{}'::jsonb),
  ('reflex-arena', 120, 5000, 500, 300000, 2, 120, 25, true, '{}'::jsonb),
  ('torre-de-blocos', 0, 500, 1000, 900000, 2, 120, 30, true, '{}'::jsonb)
on conflict (game_id) do update
set
  min_score_value = excluded.min_score_value,
  max_score_value = excluded.max_score_value,
  min_duration_ms = excluded.min_duration_ms,
  max_duration_ms = excluded.max_duration_ms,
  min_submission_interval_seconds = excluded.min_submission_interval_seconds,
  max_submissions_per_hour = excluded.max_submissions_per_hour,
  max_same_score_per_hour = excluded.max_same_score_per_hour,
  active = excluded.active,
  metadata = excluded.metadata,
  updated_at = now();

create or replace function public.arcadex_validate_match_submission(
  p_user_id uuid,
  p_game_id text,
  p_score_value integer,
  p_score_unit text,
  p_result text default null,
  p_duration_ms integer default null,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  game_row public.games%rowtype;
  rules public.game_security_rules%rowtype;
  recent_count integer := 0;
  same_score_count integer := 0;
  repeated_fast_count integer := 0;
  flags jsonb := '[]'::jsonb;
  status text := 'accepted';
  severity text := 'low';
begin
  if p_user_id is null then
    return jsonb_build_object(
      'status', 'rejected',
      'severity', 'high',
      'flags', jsonb_build_array('missing_user'),
      'notes', 'Usuario nao autenticado.'
    );
  end if;

  select * into game_row
  from public.games
  where id = p_game_id and active = true;

  if not found then
    return jsonb_build_object(
      'status', 'rejected',
      'severity', 'high',
      'flags', jsonb_build_array('inactive_or_missing_game'),
      'notes', 'Jogo nao encontrado ou inativo.'
    );
  end if;

  if game_row.record_unit <> p_score_unit then
    return jsonb_build_object(
      'status', 'rejected',
      'severity', 'high',
      'flags', jsonb_build_array('record_unit_mismatch'),
      'notes', 'Unidade de recorde incompativel.'
    );
  end if;

  if p_score_value is null or p_score_value < 0 then
    return jsonb_build_object(
      'status', 'rejected',
      'severity', 'high',
      'flags', jsonb_build_array('invalid_score'),
      'notes', 'Pontuacao invalida.'
    );
  end if;

  select * into rules
  from public.game_security_rules
  where game_id = p_game_id and active = true;

  if found then
    if p_score_value < rules.min_score_value then
      flags := flags || jsonb_build_array('score_below_minimum');
      status := 'rejected';
      severity := 'high';
    end if;

    if p_score_value > rules.max_score_value then
      flags := flags || jsonb_build_array('score_above_maximum');
      status := 'rejected';
      severity := 'high';
    end if;

    if p_duration_ms is not null and rules.min_duration_ms is not null and p_duration_ms < rules.min_duration_ms then
      flags := flags || jsonb_build_array('duration_too_short');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
    end if;

    if p_duration_ms is not null and rules.max_duration_ms is not null and p_duration_ms > rules.max_duration_ms then
      flags := flags || jsonb_build_array('duration_too_long');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
    end if;

    select count(*)::integer into recent_count
    from public.matches
    where user_id = p_user_id
      and created_at >= now() - interval '1 hour';

    if recent_count >= rules.max_submissions_per_hour then
      flags := flags || jsonb_build_array('too_many_submissions_per_hour');
      status := 'suspicious';
      severity := case when severity = 'high' then severity else 'high' end;
    end if;

    select count(*)::integer into same_score_count
    from public.matches
    where user_id = p_user_id
      and game_id = p_game_id
      and score_value = p_score_value
      and created_at >= now() - interval '1 hour';

    if same_score_count >= rules.max_same_score_per_hour then
      flags := flags || jsonb_build_array('repeated_same_score');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
    end if;

    select count(*)::integer into repeated_fast_count
    from public.matches
    where user_id = p_user_id
      and game_id = p_game_id
      and created_at >= now() - make_interval(secs => rules.min_submission_interval_seconds);

    if repeated_fast_count > 0 then
      flags := flags || jsonb_build_array('submission_interval_too_short');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
    end if;
  end if;

  if coalesce(p_metadata->>'clientTimeZone', '') = '' then
    flags := flags || jsonb_build_array('missing_client_context');
  end if;

  return jsonb_build_object(
    'status', status,
    'severity', severity,
    'flags', flags,
    'notes', case
      when status = 'accepted' then 'Partida aceita.'
      when status = 'suspicious' then 'Partida em quarentena para revisao.'
      else 'Partida rejeitada.'
    end
  );
end;
$$;

create or replace function public.log_security_event(
  p_user_id uuid,
  p_match_id uuid,
  p_event_type text,
  p_severity text,
  p_flags jsonb,
  p_details jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.security_events (user_id, match_id, event_type, severity, flags, details)
  values (
    p_user_id,
    p_match_id,
    p_event_type,
    coalesce(nullif(p_severity, ''), 'medium'),
    coalesce(p_flags, '[]'::jsonb),
    coalesce(p_details, '{}'::jsonb)
  );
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
      where user_id = p_user_id
        and validation_status = 'accepted'
        and invalidated_at is null;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'game_match_count' then
      select count(*)::integer into current_value
      from public.matches
      where user_id = p_user_id
        and game_id = achievement_state.game_id
        and validation_status = 'accepted'
        and invalidated_at is null;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'win_count' then
      select count(*)::integer into current_value
      from public.matches
      where user_id = p_user_id
        and result = 'win'
        and validation_status = 'accepted'
        and invalidated_at is null;
      qualifies := current_value >= achievement_state.requirement_value;
    elsif achievement_state.requirement_type = 'game_win_count' then
      select count(*)::integer into current_value
      from public.matches
      where user_id = p_user_id
        and game_id = achievement_state.game_id
        and result = 'win'
        and validation_status = 'accepted'
        and invalidated_at is null;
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
  xp_gain integer := 0;
  coins_gain integer := 0;
  previous_level integer;
  missions_progress jsonb := '[]'::jsonb;
  unlocked_achievements jsonb := '[]'::jsonb;
  validation jsonb;
  validation_status text;
  validation_flags jsonb;
  validation_notes text;
  validation_severity text;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  if p_result is not null and p_result not in ('win', 'loss', 'draw', 'completed') then
    raise exception 'Resultado invalido.';
  end if;

  validation := public.arcadex_validate_match_submission(
    current_user_id,
    p_game_id,
    p_score_value,
    p_score_unit,
    coalesce(p_result, 'completed'),
    p_duration_ms,
    coalesce(p_metadata, '{}'::jsonb)
  );

  validation_status := coalesce(validation->>'status', 'suspicious');
  validation_flags := coalesce(validation->'flags', '[]'::jsonb);
  validation_notes := validation->>'notes';
  validation_severity := coalesce(validation->>'severity', 'medium');

  select * into game_row
  from public.games
  where id = p_game_id and active = true;

  if not found then
    raise exception 'Jogo nao encontrado ou inativo.';
  end if;

  insert into public.profiles (id)
  values (current_user_id)
  on conflict (id) do nothing;

  select * into profile_before
  from public.profiles
  where id = current_user_id
  for update;

  previous_level := profile_before.level;
  saved_profile := profile_before;

  insert into public.matches (
    user_id,
    game_id,
    score_value,
    score_unit,
    result,
    duration_ms,
    metadata,
    validation_status,
    security_flags,
    validation_notes
  )
  values (
    current_user_id,
    p_game_id,
    greatest(coalesce(p_score_value, 0), 0),
    p_score_unit,
    coalesce(p_result, 'completed'),
    p_duration_ms,
    coalesce(p_metadata, '{}'::jsonb),
    validation_status,
    validation_flags,
    validation_notes
  )
  returning * into saved_match;

  if validation_status <> 'accepted' then
    perform public.log_security_event(
      current_user_id,
      saved_match.id,
      'match_' || validation_status,
      validation_severity,
      validation_flags,
      jsonb_build_object(
        'gameId', p_game_id,
        'scoreValue', p_score_value,
        'scoreUnit', p_score_unit,
        'result', coalesce(p_result, 'completed'),
        'durationMs', p_duration_ms,
        'notes', validation_notes
      )
    );

    return jsonb_build_object(
      'match', to_jsonb(saved_match),
      'record', null,
      'isNewRecord', false,
      'xpGained', 0,
      'coinsGained', 0,
      'newLevel', saved_profile.level,
      'levelUp', false,
      'profile', to_jsonb(saved_profile),
      'missionsProgress', '[]'::jsonb,
      'unlockedAchievements', '[]'::jsonb,
      'securityReview', validation,
      'quarantined', validation_status = 'suspicious',
      'rejected', validation_status = 'rejected'
    );
  end if;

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
    'unlockedAchievements', unlocked_achievements,
    'securityReview', validation,
    'quarantined', false,
    'rejected', false
  );
end;
$$;

create or replace function public.purchase_shop_item(p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  item_row public.shop_items%rowtype;
  profile_row public.profiles%rowtype;
  inventory_row public.user_inventory%rowtype;
  unlocked jsonb := '[]'::jsonb;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  select * into item_row
  from public.shop_items
  where id = p_item_id and active = true
  for update;

  if not found then
    raise exception 'Item nao encontrado ou inativo.';
  end if;

  insert into public.profiles (id)
  values (current_user_id)
  on conflict (id) do nothing;

  perform 1
  from public.user_inventory
  where user_id = current_user_id and shop_item_id = p_item_id;

  if found then
    raise exception 'Item ja pertence ao usuario.';
  end if;

  select * into profile_row
  from public.profiles
  where id = current_user_id
  for update;

  if profile_row.x_coins < item_row.price then
    raise exception 'Saldo insuficiente.';
  end if;

  update public.profiles
  set
    x_coins = x_coins - item_row.price,
    updated_at = now()
  where id = current_user_id
  returning * into profile_row;

  update public.user_inventory inv
  set equipped = false
  from public.shop_items owned_item
  where inv.user_id = current_user_id
    and inv.equipped = true
    and owned_item.id = inv.shop_item_id
    and owned_item.category = item_row.category;

  insert into public.user_inventory (user_id, shop_item_id, equipped)
  values (current_user_id, p_item_id, true)
  returning * into inventory_row;

  insert into public.x_coin_transactions (user_id, amount, reason, shop_item_id)
  values (current_user_id, -item_row.price, 'shop_purchase', p_item_id);

  unlocked := public.check_achievements_after_match(current_user_id);

  return jsonb_build_object(
    'balance', profile_row.x_coins,
    'item', to_jsonb(item_row),
    'inventoryItem', to_jsonb(inventory_row),
    'unlockedAchievements', unlocked
  );
end;
$$;

create or replace function public.get_period_ranking(
  p_period text default 'weekly',
  p_limit integer default 20
)
returns table (
  rank_position bigint,
  user_id uuid,
  display_name text,
  username text,
  level integer,
  score integer,
  wins integer,
  game_id text,
  record_unit text,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with bounds as (
    select case
      when p_period = 'monthly' then date_trunc('month', now())
      when p_period = 'weekly' then date_trunc('week', now())
      else date_trunc('week', now())
    end as starts_at
  ),
  totals as (
    select
      p.id as user_id,
      coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
      coalesce(p.username, 'player') as username,
      p.level,
      coalesce(sum(m.score_value), 0)::integer as score,
      count(*) filter (where m.result = 'win')::integer as wins,
      max(m.created_at) as updated_at
    from public.matches m
    join public.profiles p on p.id = m.user_id
    cross join bounds
    where m.created_at >= bounds.starts_at
      and m.validation_status = 'accepted'
      and m.invalidated_at is null
      and p.status = 'active'
    group by p.id
  )
  select
    row_number() over (order by score desc, wins desc, updated_at asc) as rank_position,
    user_id,
    display_name,
    username,
    level,
    score,
    wins,
    null::text as game_id,
    p_period::text as record_unit,
    updated_at
  from totals
  where score > 0
  order by score desc, wins desc, updated_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
$$;

create or replace function public.get_streak_ranking(p_limit integer default 20)
returns table (
  rank_position bigint,
  user_id uuid,
  display_name text,
  username text,
  level integer,
  score integer,
  wins integer,
  game_id text,
  record_unit text,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with ordered as (
    select
      m.user_id,
      m.result,
      m.created_at,
      row_number() over (partition by m.user_id order by m.created_at desc) as rn
    from public.matches m
    join public.profiles p on p.id = m.user_id
    where m.validation_status = 'accepted'
      and m.invalidated_at is null
      and p.status = 'active'
  ),
  first_non_win as (
    select user_id, min(rn) as first_loss_rn
    from ordered
    where result <> 'win'
    group by user_id
  ),
  streaks as (
    select
      ordered.user_id,
      count(*) filter (
        where ordered.result = 'win'
          and ordered.rn < coalesce(first_non_win.first_loss_rn, 2147483647)
      )::integer as streak,
      max(ordered.created_at) as updated_at
    from ordered
    left join first_non_win on first_non_win.user_id = ordered.user_id
    group by ordered.user_id
  )
  select
    row_number() over (order by streaks.streak desc, streaks.updated_at asc) as rank_position,
    p.id as user_id,
    coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
    coalesce(p.username, 'player') as username,
    p.level,
    streaks.streak as score,
    streaks.streak as wins,
    null::text as game_id,
    'streak'::text as record_unit,
    streaks.updated_at
  from streaks
  join public.profiles p on p.id = streaks.user_id
  where streaks.streak > 0
  order by streaks.streak desc, streaks.updated_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
$$;

create or replace function public.get_global_ranking(p_limit integer default 20)
returns table (
  rank_position bigint,
  user_id uuid,
  display_name text,
  username text,
  level integer,
  score integer,
  wins integer,
  game_id text,
  record_unit text,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with totals as (
    select
      p.id as user_id,
      coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
      coalesce(p.username, 'player') as username,
      p.level,
      p.xp as score,
      coalesce(sum(r.wins), 0)::integer as wins,
      p.updated_at
    from public.profiles p
    left join public.user_game_records r on r.user_id = p.id
    where p.status = 'active'
    group by p.id
  )
  select
    row_number() over (order by score desc, wins desc, updated_at asc) as rank_position,
    user_id,
    display_name,
    username,
    level,
    score,
    wins,
    null::text as game_id,
    'xp'::text as record_unit,
    updated_at
  from totals
  order by score desc, wins desc, updated_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
$$;

create or replace function public.get_wins_ranking(p_limit integer default 20)
returns table (
  rank_position bigint,
  user_id uuid,
  display_name text,
  username text,
  level integer,
  score integer,
  wins integer,
  game_id text,
  record_unit text,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with totals as (
    select
      p.id as user_id,
      coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
      coalesce(p.username, 'player') as username,
      p.level,
      count(*) filter (where m.result = 'win')::integer as wins,
      max(m.created_at) as updated_at
    from public.profiles p
    join public.matches m on m.user_id = p.id
    where p.status = 'active'
      and m.validation_status = 'accepted'
      and m.invalidated_at is null
    group by p.id
  )
  select
    row_number() over (order by wins desc, updated_at asc) as rank_position,
    user_id,
    display_name,
    username,
    level,
    wins as score,
    wins,
    null::text as game_id,
    'wins'::text as record_unit,
    updated_at
  from totals
  where wins > 0
  order by wins desc, updated_at asc
  limit least(greatest(coalesce(p_limit, 20), 1), 100);
$$;

create or replace function public.get_game_ranking(
  p_game_id text,
  p_limit integer default 20
)
returns table (
  rank_position bigint,
  user_id uuid,
  display_name text,
  username text,
  level integer,
  score integer,
  wins integer,
  game_id text,
  record_unit text,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  game_mode text;
begin
  select record_mode into game_mode
  from public.games
  where id = p_game_id and active = true;

  if game_mode is null then
    return;
  end if;

  if game_mode = 'min' then
    return query
      select
        row_number() over (order by r.best_score_value asc, r.updated_at asc) as rank_position,
        p.id as user_id,
        coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
        coalesce(p.username, 'player') as username,
        p.level,
        r.best_score_value as score,
        r.wins,
        r.game_id,
        r.record_unit,
        r.updated_at
      from public.user_game_records r
      join public.profiles p on p.id = r.user_id
      where r.game_id = p_game_id
        and r.best_score_value > 0
        and p.status = 'active'
      order by r.best_score_value asc, r.updated_at asc
      limit least(greatest(coalesce(p_limit, 20), 1), 100);
  else
    return query
      select
        row_number() over (order by r.best_score_value desc, r.updated_at asc) as rank_position,
        p.id as user_id,
        coalesce(p.display_name, p.username, 'Jogador ArcadeX') as display_name,
        coalesce(p.username, 'player') as username,
        p.level,
        r.best_score_value as score,
        r.wins,
        r.game_id,
        r.record_unit,
        r.updated_at
      from public.user_game_records r
      join public.profiles p on p.id = r.user_id
      where r.game_id = p_game_id
        and r.best_score_value > 0
        and p.status = 'active'
      order by r.best_score_value desc, r.updated_at asc
      limit least(greatest(coalesce(p_limit, 20), 1), 100);
  end if;
end;
$$;

revoke execute on function public.has_role(text) from PUBLIC, anon;
revoke execute on function public.ensure_current_profile() from PUBLIC, anon;
revoke execute on function public.record_match(text, integer, text, text, integer, jsonb, boolean) from PUBLIC, anon;
revoke execute on function public.ensure_default_inventory() from PUBLIC, anon;
revoke execute on function public.purchase_shop_item(text) from PUBLIC, anon;
revoke execute on function public.equip_shop_item(text) from PUBLIC, anon;
revoke execute on function public.ensure_user_missions_for(uuid) from PUBLIC, anon, authenticated;
revoke execute on function public.ensure_user_missions() from PUBLIC, anon;
revoke execute on function public.update_missions_after_match(uuid, text, integer, text, jsonb) from PUBLIC, anon, authenticated;
revoke execute on function public.check_achievements_after_match(uuid, text, integer, text, boolean, jsonb) from PUBLIC, anon, authenticated;
revoke execute on function public.claim_mission(text) from PUBLIC, anon;
revoke execute on function public.arcadex_validate_match_submission(uuid, text, integer, text, text, integer, jsonb) from PUBLIC, anon, authenticated;
revoke execute on function public.log_security_event(uuid, uuid, text, text, jsonb, jsonb) from PUBLIC, anon, authenticated;

grant select on public.game_security_rules to authenticated;
grant select on public.security_events to authenticated;
grant all on public.game_security_rules to service_role;
grant all on public.security_events to service_role;
grant execute on function public.has_role(text) to authenticated, service_role;
grant execute on function public.ensure_current_profile() to authenticated, service_role;
grant execute on function public.ensure_default_inventory() to authenticated, service_role;
grant execute on function public.equip_shop_item(text) to authenticated, service_role;
grant execute on function public.ensure_user_missions_for(uuid) to service_role;
grant execute on function public.ensure_user_missions() to authenticated, service_role;
grant execute on function public.update_missions_after_match(uuid, text, integer, text, jsonb) to service_role;
grant execute on function public.claim_mission(text) to authenticated, service_role;
grant execute on function public.arcadex_validate_match_submission(uuid, text, integer, text, text, integer, jsonb) to service_role;
grant execute on function public.log_security_event(uuid, uuid, text, text, jsonb, jsonb) to service_role;
grant execute on function public.get_period_ranking(text, integer) to anon, authenticated, service_role;
grant execute on function public.get_streak_ranking(integer) to anon, authenticated, service_role;
grant execute on function public.get_global_ranking(integer) to anon, authenticated, service_role;
grant execute on function public.get_wins_ranking(integer) to anon, authenticated, service_role;
grant execute on function public.get_game_ranking(text, integer) to anon, authenticated, service_role;
grant execute on function public.purchase_shop_item(text) to authenticated, service_role;
grant execute on function public.record_match(text, integer, text, text, integer, jsonb, boolean) to authenticated, service_role;
grant execute on function public.check_achievements_after_match(uuid, text, integer, text, boolean, jsonb) to service_role;
