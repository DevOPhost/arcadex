"use client";

import { useMemo, useState } from "react";
import { Crown } from "lucide-react";
import { useAchievementsState } from "@/lib/useAchievementsState";
import AchievementCard from "./AchievementCard";

type Filter = "Todas" | "Desbloqueadas" | "Bloqueadas";
const FILTERS: Filter[] = ["Todas", "Desbloqueadas", "Bloqueadas"];

export default function AchievementsView() {
  const [filter, setFilter] = useState<Filter>("Todas");
  const { achievements, loading, error, message, isAuthenticated } = useAchievementsState();
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;

  const visible = useMemo(() => {
    if (filter === "Desbloqueadas") return achievements.filter((achievement) => achievement.unlocked);
    if (filter === "Bloqueadas") return achievements.filter((achievement) => !achievement.unlocked);
    return achievements;
  }, [achievements, filter]);

  return (
    <div>
      <div className="flex flex-col gap-6 rounded-2xl border border-white/8 bg-panel p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber/15">
            <Crown className="h-5 w-5 text-amber" strokeWidth={2} />
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {unlockedCount} de {achievements.length} conquistas desbloqueadas
            </p>
            <p className="font-body text-sm text-muted">
              {isAuthenticated
                ? "Conquistas desbloqueiam conforme voce joga e evolui."
                : "Entre para salvar suas conquistas na conta."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition ${
                filter === option
                  ? "border-violet bg-violet/15 text-ink"
                  : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {(message || error) && (
        <p
          className={`mt-3 rounded-xl border px-4 py-3 font-body text-xs ${
            error ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-cyan/20 bg-cyan/10 text-cyan"
          }`}
        >
          {error || message}
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading && (
          <div className="rounded-2xl border border-white/8 bg-panel p-6 font-body text-sm text-muted">
            Carregando conquistas...
          </div>
        )}

        {!loading && visible.length === 0 && (
          <div className="rounded-2xl border border-white/8 bg-panel p-6 font-body text-sm text-muted">
            Nenhuma conquista neste filtro.
          </div>
        )}

        {!loading && visible.map((achievement) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
      </div>
    </div>
  );
}
