create or replace function public.arcadex_level_for_xp(total_xp integer)
returns integer
language sql
immutable
as $$
  select greatest(1, floor(greatest(coalesce(total_xp, 0), 0)::numeric / 1000)::integer + 1);
$$;

create or replace function public.arcadex_match_rewards(
  p_result text,
  p_is_new_record boolean
)
returns table (xp_gained integer, coins_gained integer)
language sql
immutable
as $$
  select
    least(
      80,
      25
      + case when p_result = 'win' then 20 when p_result = 'draw' then 8 else 0 end
      + case when p_is_new_record then 15 else 0 end
    )::integer as xp_gained,
    least(
      25,
      case when p_result = 'win' then 12 else 0 end
      + case when p_is_new_record then 8 else 0 end
    )::integer as coins_gained;
$$;

create or replace function public.ensure_current_profile()
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  saved_profile public.profiles%rowtype;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  insert into public.profiles (id)
  values (current_user_id)
  on conflict (id) do nothing;

  select * into saved_profile
  from public.profiles
  where id = current_user_id;

  return saved_profile;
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
    raise exception 'Unidade de recorde incompatível.';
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

  return jsonb_build_object(
    'match', to_jsonb(saved_match),
    'record', to_jsonb(saved_record),
    'isNewRecord', is_new_record,
    'xpGained', xp_gain,
    'coinsGained', coins_gain,
    'newLevel', saved_profile.level,
    'levelUp', saved_profile.level > previous_level,
    'profile', to_jsonb(saved_profile)
  );
end;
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
      coalesce(sum(r.wins), 0)::integer as wins,
      p.updated_at
    from public.profiles p
    left join public.user_game_records r on r.user_id = p.id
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
      where r.game_id = p_game_id and r.best_score_value > 0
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
      where r.game_id = p_game_id and r.best_score_value > 0
      order by r.best_score_value desc, r.updated_at asc
      limit least(greatest(coalesce(p_limit, 20), 1), 100);
  end if;
end;
$$;
