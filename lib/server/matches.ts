import type { SupabaseClient } from "@supabase/supabase-js";
import { games, getRecordConfig } from "@/lib/games-data";
import type { Database, Json, MatchRegistrationResult } from "@/lib/supabase/types";

export type MatchResult = "win" | "loss" | "draw" | "completed";

export type RegisterMatchInput = {
  gameId: string;
  scoreValue: number;
  scoreUnit: string;
  result?: MatchResult | null;
  durationMs?: number | null;
  metadata?: Json;
  updateBest?: boolean;
};

const allowedResults = new Set(["win", "loss", "draw", "completed"]);

const scoreCeilings: Record<string, number> = {
  "jogo-da-velha-x": 1,
  "dama-elite": 1,
  "xadrez-rapido": 200,
  "forca-challenge": 500,
  "memoria-quest": 50000,
  "snake-neon": 50000,
  "2048-evolution": 1000000,
  "campo-minado-cyber": 7200,
  "lig4-turbo": 1,
  "batalha-naval-radar": 300,
  "quiz-battle": 100000,
  "caca-palavras-rush": 7200,
  "pontinhos-arena": 1,
  "resta-um-journey": 32,
  "labirinto-diario": 7200,
  "palavra-secreta-x": 500,
  "reflex-arena": 5000,
  "torre-de-blocos": 500,
};

export function validateMatchInput(input: RegisterMatchInput) {
  const game = games.find((item) => item.id === input.gameId);
  if (!game) return "Jogo inválido.";

  const config = getRecordConfig(input.gameId);
  if (config.recordUnit !== input.scoreUnit) return "Unidade de recorde incompatível.";

  if (!Number.isInteger(input.scoreValue) || input.scoreValue < 0) return "Pontuação inválida.";
  if (input.scoreValue > (scoreCeilings[input.gameId] ?? 1000000)) return "Pontuação fora do limite plausível.";
  if (input.durationMs != null && (!Number.isInteger(input.durationMs) || input.durationMs < 0)) return "Duração inválida.";
  if (input.durationMs != null && input.durationMs > 24 * 60 * 60 * 1000) return "Duração fora do limite plausível.";
  if (input.result != null && !allowedResults.has(input.result)) return "Resultado inválido.";

  return null;
}

export async function registerMatch(
  supabase: SupabaseClient<Database>,
  input: RegisterMatchInput
) {
  const validationError = validateMatchInput(input);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const { data, error } = await supabase.rpc("record_match", {
    p_game_id: input.gameId,
    p_score_value: input.scoreValue,
    p_score_unit: input.scoreUnit,
    p_result: input.result ?? "completed",
    p_duration_ms: input.durationMs ?? null,
    p_metadata: input.metadata ?? {},
    p_update_best: input.updateBest ?? true,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as MatchRegistrationResult, error: null };
}
