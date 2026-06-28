import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

type ClaimPayload = {
  missionId?: unknown;
};

function friendlyMissionError(message: string) {
  if (message.includes("nao autenticado")) return "Faça login para resgatar missões.";
  if (message.includes("ja resgatada")) return "Esta missão já foi resgatada neste período.";
  if (message.includes("ainda nao concluida")) return "Complete a missão antes de resgatar.";
  return message;
}

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, "mission-claim", 15, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas de resgate. Aguarde um minuto." },
      { status: 429, headers: rateLimit.headers }
    );
  }

  if (!canUseSupabaseServer()) {
    return NextResponse.json({ error: "Resgate indisponível agora. Tente novamente mais tarde." }, { status: 503 });
  }

  const supabase = createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Faça login para resgatar missões." }, { status: 401 });
  }

  let body: ClaimPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados do resgate inválidos." }, { status: 400 });
  }

  if (typeof body.missionId !== "string" || body.missionId.length < 1) {
    return NextResponse.json({ error: "Missão inválida." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("claim_mission", { p_mission_id: body.missionId });

  if (error) {
    return NextResponse.json({ error: friendlyMissionError(error.message) }, { status: 400 });
  }

  return NextResponse.json(data, { headers: rateLimit.headers });
}
