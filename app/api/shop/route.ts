import { NextResponse } from "next/server";
import { shopItems } from "@/lib/shop-data";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

function localItems() {
  return shopItems.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    rarity: item.rarity,
    price: item.price,
    active: true,
    description: item.description,
    accent: item.accent,
    owned_by_default: Boolean(item.ownedByDefault),
  }));
}

export async function GET() {
  if (!canUseSupabaseServer()) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: false,
      items: localItems(),
      inventory: [],
      balance: null,
    });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: items, error: itemsError } = await supabase
    .from("shop_items")
    .select("id, name, category, rarity, price, active, description, accent, owned_by_default")
    .eq("active", true)
    .order("category")
    .order("price");

  if (itemsError) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: Boolean(user),
      items: localItems(),
      inventory: [],
      balance: null,
      warning: "Não foi possível atualizar a loja agora. Exibindo a vitrine básica.",
    });
  }

  if (!user) {
    return NextResponse.json({
      mode: "server",
      isAuthenticated: false,
      items,
      inventory: [],
      balance: null,
    });
  }

  await supabase.rpc("ensure_current_profile");
  await supabase.rpc("ensure_default_inventory");

  const [{ data: profile }, { data: inventory }] = await Promise.all([
    supabase.from("profiles").select("x_coins").eq("id", user.id).maybeSingle(),
    supabase.from("user_inventory").select("shop_item_id, equipped").eq("user_id", user.id),
  ]);

  return NextResponse.json({
    mode: "server",
    isAuthenticated: true,
    items,
    inventory: inventory ?? [],
    balance: profile?.x_coins ?? 0,
  });
}
