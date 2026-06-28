create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  x_coins integer not null default 0 check (x_coins >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.games (
  id text primary key,
  name text not null,
  category text not null,
  record_mode text not null check (record_mode in ('max', 'min')),
  record_unit text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null references public.games(id) on delete restrict,
  score_value integer not null check (score_value >= 0),
  score_unit text not null,
  result text check (result in ('win', 'loss', 'draw', 'completed') or result is null),
  duration_ms integer check (duration_ms >= 0 or duration_ms is null),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.user_game_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null references public.games(id) on delete cascade,
  best_score_value integer not null check (best_score_value >= 0),
  record_unit text not null,
  matches_played integer not null default 0 check (matches_played >= 0),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  draws integer not null default 0 check (draws >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, game_id)
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  primary key (user_id, role_id)
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  rarity text not null,
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.missions (
  id text primary key,
  title text not null,
  description text not null,
  frequency text not null check (frequency in ('daily', 'weekly', 'seasonal')),
  target_value integer not null check (target_value > 0),
  reward_xp integer not null default 0 check (reward_xp >= 0),
  reward_x_coins integer not null default 0 check (reward_x_coins >= 0),
  game_id text references public.games(id) on delete set null,
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mission_id text not null references public.missions(id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  claimed_at timestamptz,
  period_starts_at timestamptz not null,
  period_ends_at timestamptz not null,
  unique (user_id, mission_id, period_starts_at)
);

create table if not exists public.shop_items (
  id text primary key,
  name text not null,
  category text not null,
  rarity text not null,
  price integer not null check (price >= 0),
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_inventory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  shop_item_id text not null references public.shop_items(id) on delete cascade,
  equipped boolean not null default false,
  acquired_at timestamptz not null default now(),
  unique (user_id, shop_item_id)
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists games_set_updated_at on public.games;
create trigger games_set_updated_at before update on public.games
for each row execute function public.set_updated_at();

drop trigger if exists achievements_set_updated_at on public.achievements;
create trigger achievements_set_updated_at before update on public.achievements
for each row execute function public.set_updated_at();

drop trigger if exists missions_set_updated_at on public.missions;
create trigger missions_set_updated_at before update on public.missions
for each row execute function public.set_updated_at();

drop trigger if exists shop_items_set_updated_at on public.shop_items;
create trigger shop_items_set_updated_at before update on public.shop_items
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_name text;
  base_username text;
begin
  base_name := nullif(trim(coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))), '');
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), '[^a-zA-Z0-9_]+', '_', 'g'));

  insert into public.profiles (id, username, display_name)
  values (new.id, base_username, base_name)
  on conflict (id) do update
  set
    display_name = coalesce(excluded.display_name, public.profiles.display_name),
    username = coalesce(public.profiles.username, excluded.username);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.roles (name)
values ('user'), ('moderator'), ('admin'), ('owner')
on conflict (name) do nothing;

create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.name = role_name
  );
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
returns public.user_game_records
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  game_row public.games%rowtype;
  existing_record public.user_game_records%rowtype;
  next_best integer;
  next_wins integer := case when p_result = 'win' then 1 else 0 end;
  next_losses integer := case when p_result = 'loss' then 1 else 0 end;
  next_draws integer := case when p_result = 'draw' then 1 else 0 end;
  saved_record public.user_game_records%rowtype;
begin
  if current_user_id is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if p_score_value is null or p_score_value < 0 then
    raise exception 'Pontuação inválida.';
  end if;

  if p_duration_ms is not null and p_duration_ms < 0 then
    raise exception 'Duração inválida.';
  end if;

  select * into game_row
  from public.games
  where id = p_game_id and active = true;

  if not found then
    raise exception 'Jogo não encontrado ou inativo.';
  end if;

  if game_row.record_unit <> p_score_unit then
    raise exception 'Unidade de recorde incompatível.';
  end if;

  insert into public.matches (user_id, game_id, score_value, score_unit, result, duration_ms, metadata)
  values (current_user_id, p_game_id, p_score_value, p_score_unit, p_result, p_duration_ms, coalesce(p_metadata, '{}'::jsonb));

  select * into existing_record
  from public.user_game_records
  where user_id = current_user_id and game_id = p_game_id
  for update;

  if found then
    next_best := case
      when p_update_best is false then existing_record.best_score_value
      when existing_record.best_score_value = 0 then p_score_value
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
    if p_update_best is false then
      insert into public.user_game_records (
        user_id, game_id, best_score_value, record_unit, matches_played, wins, losses, draws
      )
      values (
        current_user_id, p_game_id, 0, p_score_unit, 1, next_wins, next_losses, next_draws
      )
      returning * into saved_record;
    else
      insert into public.user_game_records (
        user_id, game_id, best_score_value, record_unit, matches_played, wins, losses, draws
      )
      values (
        current_user_id, p_game_id, p_score_value, p_score_unit, 1, next_wins, next_losses, next_draws
      )
      returning * into saved_record;
    end if;
  end if;

  return saved_record;
end;
$$;

alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.matches enable row level security;
alter table public.user_game_records enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.missions enable row level security;
alter table public.user_missions enable row level security;
alter table public.shop_items enable row level security;
alter table public.user_inventory enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "games_select_active" on public.games;
create policy "games_select_active" on public.games
for select using (active = true);

drop policy if exists "matches_select_own" on public.matches;
create policy "matches_select_own" on public.matches
for select using (auth.uid() = user_id);

drop policy if exists "matches_insert_own" on public.matches;
create policy "matches_insert_own" on public.matches
for insert with check (auth.uid() = user_id);

drop policy if exists "records_select_own" on public.user_game_records;
create policy "records_select_own" on public.user_game_records
for select using (auth.uid() = user_id);

drop policy if exists "roles_select_authenticated" on public.roles;
create policy "roles_select_authenticated" on public.roles
for select to authenticated using (true);

drop policy if exists "user_roles_select_own" on public.user_roles;
create policy "user_roles_select_own" on public.user_roles
for select using (auth.uid() = user_id);

drop policy if exists "admin_audit_select_admin" on public.admin_audit_logs;
create policy "admin_audit_select_admin" on public.admin_audit_logs
for select using (public.has_role('admin') or public.has_role('owner'));

drop policy if exists "achievements_select_active" on public.achievements;
create policy "achievements_select_active" on public.achievements
for select using (active = true);

drop policy if exists "user_achievements_select_own" on public.user_achievements;
create policy "user_achievements_select_own" on public.user_achievements
for select using (auth.uid() = user_id);

drop policy if exists "missions_select_active" on public.missions;
create policy "missions_select_active" on public.missions
for select using (active = true);

drop policy if exists "user_missions_select_own" on public.user_missions;
create policy "user_missions_select_own" on public.user_missions
for select using (auth.uid() = user_id);

drop policy if exists "shop_items_select_active" on public.shop_items;
create policy "shop_items_select_active" on public.shop_items
for select using (active = true);

drop policy if exists "user_inventory_select_own" on public.user_inventory;
create policy "user_inventory_select_own" on public.user_inventory
for select using (auth.uid() = user_id);
