"use client";

import { motion } from "framer-motion";
import { Gamepad2, Trophy, XCircle, Percent } from "lucide-react";
import { CurrentUser, winRatePercent } from "@/lib/user-data";
import { useAllGameRecords } from "@/lib/useAllGameRecords";

export default function StatsOverview({ user }: { user: CurrentUser }) {
  const { totalMatches } = useAllGameRecords();

  // Prefer synced match count when available; otherwise keep the clean profile total.
  const matchCount = totalMatches > 0 ? totalMatches : user.matchesPlayed;

  const tiles = [
    {
      icon: Gamepad2,
      label: "Partidas jogadas",
      value: matchCount.toLocaleString("pt-BR"),
      accent: "text-cyan",
      note: totalMatches > 0 ? "online" : null,
    },
    {
      icon: Trophy,
      label: "Vitórias",
      value: user.wins.toLocaleString("pt-BR"),
      accent: "text-amber",
      note: null,
    },
    {
      icon: XCircle,
      label: "Derrotas",
      value: user.losses.toLocaleString("pt-BR"),
      accent: "text-violet",
      note: null,
    },
    {
      icon: Percent,
      label: "Taxa de vitória",
      value: `${winRatePercent(user)}%`,
      accent: "text-cyan",
      note: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {tiles.map((t, i) => (
        <motion.div
          key={t.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.06 }}
          className="rounded-2xl border border-white/8 bg-panel/60 p-5"
        >
          <t.icon className={`h-4 w-4 ${t.accent}`} strokeWidth={2} />
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-mono text-2xl font-bold text-ink">{t.value}</p>
            {t.note && (
              <span className="font-mono text-[9px] uppercase tracking-wider text-cyan">
                {t.note}
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
            {t.label}
          </p>
        </motion.div>
      ))}
    </div>
  );
}
