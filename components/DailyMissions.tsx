"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Zap } from "lucide-react";
import { missions } from "@/lib/missions-data";

export default function DailyMissions() {
  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Missões</p>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
            {missions.filter((m) => m.progress >= m.target).length}/{missions.length} concluídas
          </span>
          <Link href="/missoes" className="font-body text-xs text-muted transition hover:text-ink">
            Ver todas
          </Link>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {missions.map((m, i) => {
          const done = m.progress >= m.target;
          const pct = Math.min(100, Math.round((m.progress / m.target) * 100));

          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className={`rounded-xl border p-4 ${done ? "border-cyan/30 bg-cyan/5" : "border-white/8"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-cyan" />}
                    <p className="font-body text-sm font-medium text-ink">{m.title}</p>
                  </div>
                  <p className="mt-0.5 font-body text-xs text-muted">{m.description}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber/15 px-2 py-1 font-mono text-[10px] font-bold text-amber">
                  <Zap className="h-3 w-3" /> +{m.rewardXp}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
                  <div
                    className={`h-full rounded-full ${done ? "bg-cyan" : "bg-violet"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[10px] text-muted">
                  {m.progress}/{m.target}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
