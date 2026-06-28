"use client";

import Link from "next/link";
import { useAchievementsState } from "@/lib/useAchievementsState";

export default function RecentAchievements() {
  const { achievements, loading } = useAchievementsState();
  const unlocked = achievements.filter((achievement) => achievement.unlocked).slice(0, 4);

  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">
          Conquistas recentes
        </p>
        <Link href="/conquistas" className="font-body text-xs text-muted transition hover:text-ink">
          Ver todas
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-4">
        {loading && <p className="font-body text-xs text-muted">Carregando...</p>}

        {!loading && unlocked.length === 0 && (
          <p className="font-body text-xs text-muted">Jogue uma partida para desbloquear sua primeira conquista.</p>
        )}

        {!loading && unlocked.map((achievement) => (
          <div key={achievement.id} className="flex w-20 flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-void shadow-glow-violet">
              <achievement.icon className="h-5 w-5 text-amber" strokeWidth={2} />
            </div>
            <p className="font-body text-[11px] leading-tight text-ink/90">{achievement.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
