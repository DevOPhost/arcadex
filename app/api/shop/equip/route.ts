import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, "shop-equip", 30, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas alterações de item. Aguarde um minuto." },
      { status: 429, headers: rateLimit.headers }
    );
  }

  if (!canUseSupabaseServer()) {
    return NextResponse.json({ error: "Inventário indisponível agora. Tente novamente mais tarde." }, { status: 503 });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Entre para equipar itens na sua conta." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const itemId = typeof body?.itemId === "string" ? body.itemId : "";
  if (!itemId) {
    return NextResponse.json({ error: "Item inválido." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("equip_shop_item", { p_item_id: itemId });
  if (error) {
    return NextResponse.json({ error: error.message || "Não foi possível equipar este item." }, { status: 400 });
  }

  return NextResponse.json(data, { headers: rateLimit.headers });
}
