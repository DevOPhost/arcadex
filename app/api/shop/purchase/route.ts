import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

function friendlyError(message?: string) {
  if (!message) return "Não foi possível comprar este item agora.";
  if (message.includes("Saldo insuficiente")) return "Saldo insuficiente.";
  if (message.includes("ja pertence")) return "Você já possui este item.";
  if (message.includes("nao encontrado")) return "Item indisponível.";
  return "Não foi possível comprar este item agora.";
}

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, "shop-purchase", 12, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas de compra. Aguarde um minuto." },
      { status: 429, headers: rateLimit.headers }
    );
  }

  if (!canUseSupabaseServer()) {
    return NextResponse.json({ error: "Compras indisponíveis agora. Tente novamente mais tarde." }, { status: 503 });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Entre para comprar itens com X-Coins." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const itemId = typeof body?.itemId === "string" ? body.itemId : "";
  if (!itemId) {
    return NextResponse.json({ error: "Item inválido." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("purchase_shop_item", { p_item_id: itemId });
  if (error) {
    return NextResponse.json({ error: friendlyError(error.message) }, { status: 400 });
  }

  return NextResponse.json(data, { headers: rateLimit.headers });
}
