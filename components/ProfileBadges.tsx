"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useAchievementsState } from "@/lib/useAchievementsState";

export default function ProfileBadges() {
  const { achievements, loading } = useAchievementsState();

  return (
    <div id="conquistas" className="rounded-2xl border border-white/8 bg-panel p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">Medalhas</p>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            {loading ? "..." : `${achievements.filter((a) => a.unlocked).length}/${achievements.length} desbloqueadas`}
          </span>
          <Link href="/conquistas" className="font-body text-xs text-muted transition hover:text-ink">
            Ver todas
          </Link>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
        {achievements.slice(0, 8).map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: i * 0.05 }}
            className="flex flex-col items-center gap-2 text-center"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full border ${
                a.unlocked ? "border-white/15 bg-void shadow-glow-violet" : "border-white/8 bg-void/60"
              }`}
            >
              {a.unlocked ? (
                <a.icon className="h-5 w-5 text-amber" strokeWidth={2} />
              ) : (
                <Lock className="h-4 w-4 text-muted/60" strokeWidth={2} />
              )}
            </div>
            <p className={`font-body text-xs font-medium ${a.unlocked ? "text-ink" : "text-muted/60"}`}>
              {a.label}
            </p>
            <p className="font-mono text-[9px] text-muted/60">
              {a.unlocked ? a.unlockedLabel : "bloqueada"}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
