alter table public.shop_items
  add column if not exists description text,
  add column if not exists accent text,
  add column if not exists owned_by_default boolean not null default false;

create table if not exists public.x_coin_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null,
  shop_item_id text references public.shop_items(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.x_coin_transactions enable row level security;

drop policy if exists "x_coin_transactions_select_own" on public.x_coin_transactions;
create policy "x_coin_transactions_select_own" on public.x_coin_transactions
for select using (auth.uid() = user_id);

drop policy if exists "shop_items_select_active" on public.shop_items;
create policy "shop_items_select_active" on public.shop_items
for select using (active = true);

drop policy if exists "user_inventory_select_own" on public.user_inventory;
create policy "user_inventory_select_own" on public.user_inventory
for select using (auth.uid() = user_id);

create or replace function public.ensure_default_inventory()
returns setof public.user_inventory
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

  insert into public.profiles (id)
  values (current_user_id)
  on conflict (id) do nothing;

  insert into public.user_inventory (user_id, shop_item_id, equipped)
  select
    current_user_id,
    item.id,
    not exists (
      select 1
      from public.user_inventory existing
      join public.shop_items existing_item on existing_item.id = existing.shop_item_id
      where existing.user_id = current_user_id
        and existing.equipped = true
        and existing_item.category = item.category
    )
  from public.shop_items item
  where item.active = true and item.owned_by_default = true
  on conflict (user_id, shop_item_id) do nothing;

  return query
    select inv.*
    from public.user_inventory inv
    where inv.user_id = current_user_id;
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

  return jsonb_build_object(
    'balance', profile_row.x_coins,
    'item', to_jsonb(item_row),
    'inventoryItem', to_jsonb(inventory_row)
  );
end;
$$;

create or replace function public.equip_shop_item(p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  item_row public.shop_items%rowtype;
begin
  if current_user_id is null then
    raise exception 'Usuario nao autenticado.';
  end if;

  select item.* into item_row
  from public.shop_items item
  join public.user_inventory inv on inv.shop_item_id = item.id
  where inv.user_id = current_user_id
    and item.id = p_item_id
    and item.active = true;

  if not found then
    raise exception 'Item nao pertence ao usuario.';
  end if;

  update public.user_inventory inv
  set equipped = false
  from public.shop_items owned_item
  where inv.user_id = current_user_id
    and inv.equipped = true
    and owned_item.id = inv.shop_item_id
    and owned_item.category = item_row.category;

  update public.user_inventory
  set equipped = true
  where user_id = current_user_id and shop_item_id = p_item_id;

  return jsonb_build_object(
    'item', to_jsonb(item_row),
    'inventory', (
      select coalesce(jsonb_agg(to_jsonb(inv)), '[]'::jsonb)
      from public.user_inventory inv
      where inv.user_id = current_user_id
    )
  );
end;
$$;

grant select on public.shop_items to anon, authenticated;
grant select on public.user_inventory to authenticated;
grant select on public.x_coin_transactions to authenticated;
grant all on public.shop_items to service_role;
grant all on public.user_inventory to service_role;
grant all on public.x_coin_transactions to service_role;

grant execute on function public.ensure_default_inventory() to authenticated, service_role;
grant execute on function public.purchase_shop_item(text) to authenticated, service_role;
grant execute on function public.equip_shop_item(text) to authenticated, service_role;
