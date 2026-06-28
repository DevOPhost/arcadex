"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { missions as localMissions } from "./missions-data";

export type MissionViewRow = {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardXp: number;
  rewardXCoins: number;
  frequency: "Diaria" | "Semanal" | "Temporada" | "Fixa";
  gameId?: string;
  claimed: boolean;
};

type RemoteMission = {
  mission_id: string;
  title: string;
  description: string;
  frequency: "daily" | "weekly" | "seasonal" | "fixed";
  target_value: number;
  progress: number;
  reward_xp: number;
  reward_x_coins: number;
  game_id: string | null;
  claimed_at: string | null;
};

type MissionPayload = {
  mode: "local" | "server";
  isAuthenticated: boolean;
  missions: RemoteMission[];
  warning?: string;
};

const STORAGE_KEY = "arcadex:missions:claimed";

function frequencyLabel(frequency: RemoteMission["frequency"]): MissionViewRow["frequency"] {
  if (frequency === "weekly") return "Semanal";
  if (frequency === "seasonal") return "Temporada";
  if (frequency === "fixed") return "Fixa";
  return "Diaria";
}

function readClaimed() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as string[] : [];
  } catch {
    return [];
  }
}

function localRows(claimed: string[]): MissionViewRow[] {
  return localMissions.map((mission) => ({
    id: mission.id,
    title: mission.title,
    description: mission.description,
    progress: mission.progress,
    target: mission.target,
    rewardXp: mission.rewardXp,
    rewardXCoins: 0,
    frequency: mission.frequency === "Semanal" ? "Semanal" : "Diaria",
    gameId: mission.gameId,
    claimed: claimed.includes(mission.id),
  }));
}

function normalizeMission(row: RemoteMission): MissionViewRow {
  return {
    id: row.mission_id,
    title: row.title,
    description: row.description,
    progress: row.progress,
    target: row.target_value,
    rewardXp: row.reward_xp,
    rewardXCoins: row.reward_x_coins,
    frequency: frequencyLabel(row.frequency),
    gameId: row.game_id ?? undefined,
    claimed: Boolean(row.claimed_at),
  };
}

export function useMissionsState() {
  const [missions, setMissions] = useState<MissionViewRow[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const claimedRef = useRef<string[]>([]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    claimedRef.current = readClaimed();

    try {
      const response = await fetch("/api/missions", { cache: "no-store" });
      if (!response.ok) throw new Error("Não foi possível carregar missões.");

      const payload = await response.json() as MissionPayload;
      setIsAuthenticated(payload.isAuthenticated);
      setMissions(payload.missions.map(normalizeMission));
      setMessage(payload.warning ?? "");
    } catch (caught) {
      setIsAuthenticated(false);
      setMissions(localRows(claimedRef.current));
      setError(caught instanceof Error ? caught.message : "Não foi possível carregar missões.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const claimMission = useCallback(async (id: string) => {
    setPendingId(id);
    setMessage("");
    setError("");

    if (isAuthenticated) {
      const response = await fetch("/api/missions/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId: id }),
      });

      const payload = await response.json().catch(() => null);
      setPendingId(null);

      if (!response.ok) {
        setError(payload?.error ?? "Não foi possível resgatar esta missão.");
        return;
      }

      setMessage(`Missão resgatada: +${payload.xpGained ?? 0} XP e +${payload.coinsGained ?? 0} X-Coins.`);
      await reload();
      return;
    }

    const claimed = [...claimedRef.current, id].filter((item, index, list) => list.indexOf(item) === index);
    claimedRef.current = claimed;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(claimed));
    } catch {
      // local fallback can fail silently.
    }

    setMissions(localRows(claimed));
    setPendingId(null);
    setMessage("Resgate salvo no modo visitante. Entre para receber recompensas na sua conta.");
  }, [isAuthenticated, reload]);

  return useMemo(() => ({
    missions,
    loading,
    error,
    message,
    pendingId,
    isAuthenticated,
    claimMission,
  }), [claimMission, error, isAuthenticated, loading, message, missions, pendingId]);
}
