"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Achievement } from "./achievements-data";
import { achievements as localAchievements, getAchievementIcon } from "./achievements-data";
import type { Rarity } from "./shop-data";

type RemoteAchievement = {
  id: string;
  title: string;
  description: string;
  rarity: string;
  metadata: unknown;
  unlocked_at: string | null;
};

type AchievementsPayload = {
  mode: "local" | "server";
  isAuthenticated: boolean;
  achievements: RemoteAchievement[];
  warning?: string;
};

function unlockedLabel(unlockedAt: string | null) {
  if (!unlockedAt) return undefined;

  const date = new Date(unlockedAt);
  if (Number.isNaN(date.getTime())) return "recentemente";

  return `em ${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`;
}

function hintFromMetadata(metadata: unknown) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return undefined;
  const hint = (metadata as { hint?: unknown }).hint;
  return typeof hint === "string" ? hint : undefined;
}

function normalizeAchievement(row: RemoteAchievement): Achievement {
  const local = localAchievements.find((achievement) => achievement.id === row.id);

  return {
    id: row.id,
    label: row.title,
    description: row.description,
    icon: getAchievementIcon(row.id),
    rarity: row.rarity as Rarity,
    unlocked: Boolean(row.unlocked_at),
    unlockedLabel: unlockedLabel(row.unlocked_at),
    unlockHint: hintFromMetadata(row.metadata) ?? local?.unlockHint ?? row.description,
  };
}

export function useAchievementsState() {
  const [achievements, setAchievements] = useState<Achievement[]>(localAchievements);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/achievements", { cache: "no-store" });
      if (!response.ok) throw new Error("Não foi possível carregar conquistas.");

      const payload = await response.json() as AchievementsPayload;
      setAchievements(payload.achievements.map(normalizeAchievement));
      setIsAuthenticated(payload.isAuthenticated);
      setMessage(payload.warning ?? "");
    } catch (caught) {
      setAchievements(localAchievements);
      setIsAuthenticated(false);
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar conquistas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return useMemo(() => ({
    achievements,
    isAuthenticated,
    loading,
    message,
    error,
    reload,
  }), [achievements, error, isAuthenticated, loading, message, reload]);
}
