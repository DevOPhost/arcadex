import { NextResponse } from "next/server";
import { games } from "@/lib/games-data";
import {
  getGameRecordRanking,
  getGlobalRanking,
  getPeriodRanking,
  getStreakRanking,
  getWinsRanking,
} from "@/lib/server/rankings";

const validTabs = new Set(["geral", "semanal", "mensal", "porJogo", "vitorias", "sequencia"]);
const gameIds = new Set(games.map((game) => game.id));

function limitFrom(searchParams: URLSearchParams) {
  const raw = Number(searchParams.get("limit") ?? 20);
  if (!Number.isFinite(raw)) return 20;
  return Math.min(Math.max(Math.round(raw), 1), 100);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab") ?? "geral";
  const limit = limitFrom(url.searchParams);

  if (!validTabs.has(tab)) {
    return NextResponse.json({ error: "Aba de ranking inválida." }, { status: 400 });
  }

  if (tab === "porJogo") {
    const gameId = url.searchParams.get("gameId") ?? games[0].id;
    if (!gameIds.has(gameId)) {
      return NextResponse.json({ error: "Jogo inválido." }, { status: 400 });
    }

    const rows = await getGameRecordRanking(gameId, limit);
    return NextResponse.json(
      { mode: rows.length ? "server" : "empty", tab, gameId, rows },
      { headers: { "Cache-Control": "public, max-age=20, s-maxage=60, stale-while-revalidate=120" } }
    );
  }

  const rows =
    tab === "semanal" ? await getPeriodRanking("weekly", limit) :
    tab === "mensal" ? await getPeriodRanking("monthly", limit) :
    tab === "vitorias" ? await getWinsRanking(limit) :
    tab === "sequencia" ? await getStreakRanking(limit) :
    await getGlobalRanking(limit);

  return NextResponse.json(
    { mode: rows.length ? "server" : "empty", tab, rows },
    { headers: { "Cache-Control": "public, max-age=20, s-maxage=60, stale-while-revalidate=120" } }
  );
}
