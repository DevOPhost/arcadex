"use client";

import { motion } from "framer-motion";

export default function XpProgress({
  level,
  xpIntoLevel,
  xpForLevel,
}: {
  level: number;
  xpIntoLevel: number;
  xpForLevel: number;
}) {
  const pct = Math.min(100, Math.round((xpIntoLevel / xpForLevel) * 100));

  return (
    <div className="rounded-2xl border border-white/8 bg-panel/60 p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-violet/15 px-2.5 py-1 font-mono text-xs font-bold text-violet">
            Nv. {level}
          </span>
          <span className="font-body text-sm text-muted">Progresso de nível</span>
        </div>
        <span className="font-mono text-xs text-muted">
          {xpIntoLevel.toLocaleString("pt-BR")} / {xpForLevel.toLocaleString("pt-BR")} XP
        </span>
      </div>

      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/8">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-violet to-cyan shadow-glow-violet"
        />
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
        Faltam {(xpForLevel - xpIntoLevel).toLocaleString("pt-BR")} XP para o nível {level + 1}
      </p>
    </div>
  );
}
