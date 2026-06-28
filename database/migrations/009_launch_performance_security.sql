alter table public.game_security_rules
  add column if not exists requires_duration boolean not null default false,
  add column if not exists requires_client_context boolean not null default true,
  add column if not exists min_client_events integer not null default 0,
  add column if not exists max_score_per_second numeric;

update public.game_security_rules
set
  requires_duration = true,
  requires_client_context = true,
  min_client_events = 0,
  max_score_per_second = case game_id
    when 'snake-neon' then 60
    when '2048-evolution' then 2500
    when 'memoria-quest' then 2500
    when 'quiz-battle' then 2500
    when 'torre-de-blocos' then 8
    when 'xadrez-rapido' then 2
    when 'forca-challenge' then 4
    when 'palavra-secreta-x' then 4
    else null
  end,
  updated_at = now();

create or replace function public.get_nav_context()
returns table (
  user_id uuid,
  display_name text,
  username text,
  status text,
  is_admin boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    p.display_name,
    p.username,
    p.status,
    exists (
      select 1
      from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = p.id
        and r.name in ('admin', 'owner')
    ) as is_admin
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;

create or replace function public.get_current_access_context()
returns table (
  user_id uuid,
  status text,
  is_admin boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id as user_id,
    p.status,
    exists (
      select 1
      from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = p.id
        and r.name in ('admin', 'owner')
    ) as is_admin
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;

create or replace function public.get_admin_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'players', (select count(*) from public.profiles),
    'games', (select count(*) from public.games),
    'missions', (select count(*) from public.missions),
    'achievements', (select count(*) from public.achievements),
    'shopItems', (select count(*) from public.shop_items),
    'matchesToday', (
      select count(*)
      from public.matches
      where created_at >= date_trunc('day', now())
    ),
    'xCoins', (select coalesce(sum(x_coins), 0) from public.profiles),
    'suspiciousMatches', (
      select count(*)
      from public.matches
      where validation_status <> 'accepted'
        and invalidated_at is null
    )
  );
$$;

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
  client_events integer := 0;
  score_per_second numeric := 0;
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

    if rules.requires_duration and p_duration_ms is null then
      flags := flags || jsonb_build_array('duration_missing');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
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

    if p_duration_ms is not null and p_duration_ms > 0 and rules.max_score_per_second is not null then
      score_per_second := p_score_value::numeric / greatest(p_duration_ms::numeric / 1000, 0.001);
      if score_per_second > rules.max_score_per_second then
        flags := flags || jsonb_build_array('score_velocity_impossible');
        status := case when status = 'rejected' then status else 'suspicious' end;
        severity := case when severity = 'high' then severity else 'high' end;
      end if;
    end if;

    if rules.requires_client_context and (
      coalesce(p_metadata->>'clientTimeZone', '') = ''
      or coalesce(p_metadata->'serverContext'->>'receivedAt', '') = ''
    ) then
      flags := flags || jsonb_build_array('missing_client_context');
      status := case when status = 'rejected' then status else 'suspicious' end;
      severity := case when severity = 'high' then severity else 'medium' end;
    end if;

    if coalesce(p_metadata->>'clientEventCount', '') ~ '^[0-9]+$' then
      client_events := (p_metadata->>'clientEventCount')::integer;
    end if;

    if client_events < rules.min_client_events then
      flags := flags || jsonb_build_array('insufficient_client_events');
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

revoke execute on function public.get_nav_context() from PUBLIC, anon;
revoke execute on function public.get_current_access_context() from PUBLIC, anon;
revoke execute on function public.get_admin_overview() from PUBLIC, anon, authenticated;

grant execute on function public.get_nav_context() to authenticated, service_role;
grant execute on function public.get_current_access_context() to authenticated, service_role;
grant execute on function public.get_admin_overview() to service_role;
grant execute on function public.arcadex_validate_match_submission(uuid, text, integer, text, text, integer, jsonb) to service_role;
