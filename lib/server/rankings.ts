import { getRecordConfig } from "@/lib/games-data";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";
import type { RankingRow } from "@/lib/supabase/types";

export type RealRankingEntry = {
  rankPosition: number;
  userId: string;
  displayName: string;
  username: string;
  level: number;
  score: number;
  wins: number;
  gameId: string | null;
  recordUnit: string;
  updatedAt: string;
};

export type RealRankings = {
  global: RealRankingEntry[];
  weekly: RealRankingEntry[];
  monthly: RealRankingEntry[];
  wins: RealRankingEntry[];
  streak: RealRankingEntry[];
  byGame: Record<string, RealRankingEntry[]>;
};

function mapRow(row: RankingRow): RealRankingEntry {
  return {
    rankPosition: row.rank_position,
    userId: row.user_id,
    displayName: row.display_name,
    username: row.username,
    level: row.level,
    score: row.score,
    wins: row.wins,
    gameId: row.game_id,
    recordUnit: row.record_unit,
    updatedAt: row.updated_at,
  };
}

export async function getGlobalRanking(limit = 20): Promise<RealRankingEntry[]> {
  if (!canUseSupabaseServer()) return [];

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_global_ranking", { p_limit: limit });
  if (error || !data) return [];

  return data.map(mapRow);
}

export async function getWinsRanking(limit = 20): Promise<RealRankingEntry[]> {
  if (!canUseSupabaseServer()) return [];

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_wins_ranking", { p_limit: limit });
  if (error || !data) return [];

  return data.map(mapRow);
}

export async function getPeriodRanking(period: "weekly" | "monthly", limit = 20): Promise<RealRankingEntry[]> {
  if (!canUseSupabaseServer()) return [];

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_period_ranking", {
    p_period: period,
    p_limit: limit,
  });
  if (error || !data) return [];

  return data.map(mapRow);
}

export async function getStreakRanking(limit = 20): Promise<RealRankingEntry[]> {
  if (!canUseSupabaseServer()) return [];

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_streak_ranking", { p_limit: limit });
  if (error || !data) return [];

  return data.map(mapRow);
}

export async function getGameRecordRanking(gameId: string, limit = 20): Promise<RealRankingEntry[]> {
  if (!canUseSupabaseServer()) return [];

  getRecordConfig(gameId);

  const supabase = createClient();
  const { data, error } = await supabase.rpc("get_game_ranking", {
    p_game_id: gameId,
    p_limit: limit,
  });

  if (error || !data) return [];

  return data.map(mapRow);
}

export async function getRealRankings(gameIds: string[]): Promise<RealRankings> {
  const [global, weekly, monthly, wins, streak, gameRankings] = await Promise.all([
    getGlobalRanking(20),
    getPeriodRanking("weekly", 20),
    getPeriodRanking("monthly", 20),
    getWinsRanking(20),
    getStreakRanking(20),
    Promise.all(gameIds.map(async (gameId) => [gameId, await getGameRecordRanking(gameId, 20)] as const)),
  ]);

  const byGame = Object.fromEntries(gameRankings.filter(([, ranking]) => ranking.length > 0));

  return {
    global,
    weekly,
    monthly,
    wins,
    streak,
    byGame,
  };
}
