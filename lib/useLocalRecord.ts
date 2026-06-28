"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getRecordConfig, type RecordMode } from "./games-data";
import { submitMatch, type SubmitMatchResult } from "./useSubmitMatch";

type LocalRecord = { best: number; matches: number; hasRecord?: boolean };
type SubmitScoreOptions = {
  durationMs?: number | null;
  result?: "win" | "loss" | "draw" | "completed";
  metadata?: Record<string, unknown>;
};

const EMPTY: LocalRecord = { best: 0, matches: 0, hasRecord: false };

function saveLocalRecord(key: string, record: LocalRecord) {
  try {
    window.localStorage.setItem(key, JSON.stringify(record));
  } catch {
    // localStorage can fail in private mode or under quota pressure.
  }
}

export function useLocalRecord(gameId: string, mode: RecordMode = "max") {
  const key = `arcadex:record:${gameId}`;
  const [record, setRecord] = useState<LocalRecord | null>(null);
  const [lastProgress, setLastProgress] = useState<SubmitMatchResult>(null);
  const recordRef = useRef<LocalRecord>(EMPTY);

  useEffect(() => {
    let initial = EMPTY;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) initial = { ...EMPTY, ...JSON.parse(raw) };
    } catch {
      initial = EMPTY;
    }
    recordRef.current = initial;
    setRecord(initial);
  }, [key]);

  const submitScore = useCallback(
    (score: number, updateBest: boolean = true, options: SubmitScoreOptions = {}) => {
      const config = getRecordConfig(gameId);
      const prev = recordRef.current;
      let best = prev.best;
      let hasRecord = prev.hasRecord ?? prev.matches > 0;

      if (updateBest) {
        best = mode === "min" ? (!hasRecord ? score : Math.min(prev.best, score)) : Math.max(prev.best, score);
        hasRecord = true;
      }

      const next: LocalRecord = { best, matches: prev.matches + 1, hasRecord };
      recordRef.current = next;
      setRecord(next);
      saveLocalRecord(key, next);

      void submitMatch({
        gameId,
        scoreValue: score,
        scoreUnit: config.recordUnit,
        result: options.result ?? (updateBest ? "win" : "loss"),
        durationMs: options.durationMs ?? null,
        updateBest,
        metadata: { source: "local-game", ...options.metadata },
      }).then((progress) => {
        setLastProgress(progress);
        if (!progress?.record) return;

        const synced: LocalRecord = {
          best: progress.record.best_score_value,
          matches: progress.record.matches_played,
          hasRecord: progress.record.best_score_value > 0,
        };

        recordRef.current = synced;
        setRecord(synced);
        saveLocalRecord(key, synced);
      });

      return next;
    },
    [gameId, key, mode]
  );

  return { record, submitScore, lastProgress };
}
