import { NextResponse } from "next/server";
import { registerMatch, type MatchResult } from "@/lib/server/matches";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/types";

type MatchPayload = {
  gameId?: unknown;
  scoreValue?: unknown;
  scoreUnit?: unknown;
  result?: unknown;
  durationMs?: unknown;
  metadata?: unknown;
  updateBest?: unknown;
};

function parsePayload(payload: MatchPayload, request: Request) {
  const serializedMetadata = payload.metadata && typeof payload.metadata === "object"
    ? JSON.stringify(payload.metadata)
    : "{}";
  if (serializedMetadata.length > 8_192) {
    throw new Error("Metadados da partida excedem o limite permitido.");
  }

  const parsedMetadata =
    payload.metadata && typeof payload.metadata === "object"
      ? JSON.parse(serializedMetadata)
      : {};

  const metadata: Json = {
    ...parsedMetadata,
    serverContext: {
      userAgent: request.headers.get("user-agent")?.slice(0, 180) ?? null,
      forwardedFor: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim().slice(0, 80) ?? null,
      receivedAt: new Date().toISOString(),
    },
  };

  return {
    gameId: typeof payload.gameId === "string" ? payload.gameId : "",
    scoreValue: typeof payload.scoreValue === "number" ? payload.scoreValue : Number.NaN,
    scoreUnit: typeof payload.scoreUnit === "string" ? payload.scoreUnit : "",
    result: typeof payload.result === "string" ? payload.result as MatchResult : "completed",
    durationMs: typeof payload.durationMs === "number" ? payload.durationMs : null,
    metadata,
    updateBest: typeof payload.updateBest === "boolean" ? payload.updateBest : true,
  };
}

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request, "matches", 30, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas partidas enviadas em pouco tempo. Aguarde um minuto." },
      { status: 429, headers: rateLimit.headers }
    );
  }

  if (!canUseSupabaseServer()) {
    return NextResponse.json(
      { error: "Não foi possível salvar a partida agora." },
      { status: 503 }
    );
  }

  const supabase = createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Entre para sincronizar esta partida." }, { status: 401 });
  }

  let body: MatchPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados da partida inválidos." }, { status: 400 });
  }

  let parsed;
  try {
    parsed = parsePayload(body, request);
  } catch (caught) {
    return NextResponse.json(
      { error: caught instanceof Error ? caught.message : "Metadados da partida inválidos." },
      { status: 413 }
    );
  }

  const { data, error } = await registerMatch(supabase, parsed);

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  return NextResponse.json(data, { headers: rateLimit.headers });
}
