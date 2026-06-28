"use client";

import { useEffect, useState } from "react";
import { formatRecordValue, playableGameIds } from "./games-data";
import { canUseSupabase, createClient } from "./supabase/client";

export type GameRecord = {
  gameId: string;
  best: number;
  matches: number;
  hasRecord: boolean;
};

const EMPTY = { best: 0, matches: 0, hasRecord: false };

function readRecord(gameId: string): GameRecord {
  const key = `arcadex:record:${gameId}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return { gameId, ...EMPTY, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { gameId, ...EMPTY };
}

export function useAllGameRecords() {
  const [records, setRecords] = useState<GameRecord[] | null>(null);

  useEffect(() => {
    let active = true;
    const localRecords = playableGameIds.map(readRecord);
    setRecords(localRecords);

    async function loadServerRecords() {
      if (!canUseSupabase()) return;

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("user_game_records")
        .select("game_id, best_score_value, matches_played")
        .eq("user_id", user.id);

      if (!active || error || !data) return;

      const byGame = new Map(
        data.map((row) => [
          row.game_id,
          {
            gameId: row.game_id,
            best: row.best_score_value,
            matches: row.matches_played,
            hasRecord: row.best_score_value > 0,
          },
        ])
      );

      setRecords(playableGameIds.map((gameId) => byGame.get(gameId) ?? readRecord(gameId)));
    }

    void loadServerRecords();

    return () => {
      active = false;
    };
  }, []);

  const totalMatches = records?.reduce((sum, r) => sum + r.matches, 0) ?? 0;
  const gamesWithRecord = records?.filter((r) => r.hasRecord) ?? [];

  function formatRecord(r: GameRecord): string {
    if (!r.hasRecord) return "—";
    return formatRecordValue(r.gameId, r.best);
  }

  return { records, totalMatches, gamesWithRecord, formatRecord };
}
