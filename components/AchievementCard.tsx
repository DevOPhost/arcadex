import { Lock } from "lucide-react";
import { Achievement } from "@/lib/achievements-data";
import { Rarity } from "@/lib/shop-data";

const RARITY_STYLE: Record<Rarity, string> = {
  Comum: "text-ink/70 border-white/15",
  Raro: "text-cyan border-cyan/30",
  Épico: "text-violet border-violet/30",
  Lendário: "text-amber border-amber/30",
};

export default function AchievementCard({ achievement }: { achievement: Achievement }) {
  return (
    <div
      className={`flex flex-col rounded-2xl border p-5 ${
        achievement.unlocked ? "border-white/8 bg-panel" : "border-white/8 bg-panel/40"
      }`}
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full border ${
            achievement.unlocked ? "border-white/15 bg-void shadow-glow-violet" : "border-white/8 bg-void/60"
          }`}
        >
          {achievement.unlocked ? (
            <achievement.icon className="h-5 w-5 text-amber" strokeWidth={2} />
          ) : (
            <Lock className="h-4 w-4 text-muted/60" strokeWidth={2} />
          )}
        </div>
        <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${RARITY_STYLE[achievement.rarity]}`}>
          {achievement.rarity}
        </span>
      </div>

      <p className={`mt-4 font-display text-base font-semibold ${achievement.unlocked ? "text-ink" : "text-ink/70"}`}>
        {achievement.label}
      </p>
      <p className="mt-1.5 font-body text-xs leading-relaxed text-muted">{achievement.description}</p>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-muted/70">
        {achievement.unlocked ? `Desbloqueada ${achievement.unlockedLabel}` : achievement.unlockHint}
      </p>
    </div>
  );
}
