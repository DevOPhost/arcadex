"use client";

import { CheckCircle2, Zap, Flag } from "lucide-react";
import type { MissionViewRow } from "@/lib/useMissionsState";
import { getGameById } from "@/lib/games-data";
import { accentText, accentSoftBg } from "@/lib/accent";

export default function MissionRow({
  mission,
  claimed,
  pending,
  onClaim,
}: {
  mission: MissionViewRow;
  claimed: boolean;
  pending?: boolean;
  onClaim: () => void;
}) {
  const game = mission.gameId ? getGameById(mission.gameId) : undefined;
  const Icon = game?.icon ?? Flag;
  const done = mission.progress >= mission.target;
  const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));

  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
        claimed ? "border-white/8 bg-panel/40" : done ? "border-cyan/30 bg-cyan/5" : "border-white/8 bg-panel"
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${game ? accentSoftBg[game.accent] : "bg-white/8"}`}>
          <Icon className={`h-5 w-5 ${game ? accentText[game.accent] : "text-muted"}`} strokeWidth={2} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            {claimed && <CheckCircle2 className="h-4 w-4 text-cyan" />}
            <p className="font-body text-sm font-medium text-ink">{mission.title}</p>
          </div>
          <p className="mt-0.5 font-body text-xs text-muted">{mission.description}</p>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 w-40 max-w-[50vw] overflow-hidden rounded-full bg-white/8">
              <div
                className={`h-full rounded-full ${done ? "bg-cyan" : "bg-violet"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-muted">
              {mission.progress}/{mission.target}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
        <div className="flex flex-wrap justify-end gap-2">
          <span className="flex items-center gap-1 rounded-full bg-amber/15 px-2.5 py-1 font-mono text-[10px] font-bold text-amber">
            <Zap className="h-3 w-3" /> +{mission.rewardXp} XP
          </span>
          {mission.rewardXCoins > 0 && (
            <span className="rounded-full bg-cyan/10 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan">
              +{mission.rewardXCoins} X-Coins
            </span>
          )}
        </div>

        {claimed ? (
          <span className="font-mono text-[10px] uppercase tracking-wider text-cyan">Resgatado</span>
        ) : done ? (
          <button
            onClick={onClaim}
            disabled={pending}
            className="rounded-full bg-violet px-4 py-1.5 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
          >
            {pending ? "..." : "Resgatar"}
          </button>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Em progresso</span>
        )}
      </div>
    </div>
  );
}
