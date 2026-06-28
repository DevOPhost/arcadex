"use client";

import { useCallback } from "react";
import type { MatchRegistrationResult } from "./supabase/types";

export type SubmitMatchInput = {
  gameId: string;
  scoreValue: number;
  scoreUnit: string;
  result?: "win" | "loss" | "draw" | "completed";
  durationMs?: number | null;
  metadata?: Record<string, unknown>;
  updateBest?: boolean;
};

export type SubmitMatchResult = MatchRegistrationResult | null;

export async function submitMatch(input: SubmitMatchInput): Promise<SubmitMatchResult> {
  try {
    const response = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!response.ok) return null;

    return await response.json() as MatchRegistrationResult;
  } catch {
    return null;
  }
}

export function useSubmitMatch() {
  return useCallback((input: SubmitMatchInput) => submitMatch(input), []);
}
