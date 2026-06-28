"use client";

import { motion } from "framer-motion";
import { Pencil } from "lucide-react";
import Avatar from "./Avatar";
import { CurrentUser, winRatePercent } from "@/lib/user-data";
import { useShopState } from "@/lib/useShopState";

export default function ProfileHeader({ user }: { user: CurrentUser }) {
  const { equippedItems } = useShopState(user.xCoins);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-white/8 bg-panel p-8"
    >
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-violet/15 blur-[100px]" />
      <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-cyan/10 blur-[100px]" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
          <Avatar initials={user.avatarInitials} gradient={user.avatarGradient} size="xl" frame="circuit" />
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h1 className="font-display text-2xl font-semibold text-ink">{user.name}</h1>
              <span className="rounded-full bg-violet/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-violet">
                Nv. {user.level}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-xs text-muted">@{user.handle} · {user.joinedLabel}</p>
            <p className="mt-3 max-w-md font-body text-sm leading-relaxed text-ink/80">{user.bio}</p>
            {equippedItems.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                {equippedItems.slice(0, 4).map((item) => (
                  <span key={item.id} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-body text-[11px] text-muted">
                    {item.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="flex shrink-0 items-center gap-2 self-center rounded-full border border-white/15 px-4 py-2 font-body text-sm font-medium text-ink transition hover:border-cyan/50 hover:text-cyan sm:self-start"
        >
          <Pencil className="h-3.5 w-3.5" />
          Editar perfil
        </button>
      </div>

      <div className="relative mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="font-mono text-lg font-bold text-ink">#{user.rankGeneral}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Rank geral</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="font-mono text-lg font-bold text-ink">#{user.rankWeekly}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Rank semanal</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="font-mono text-lg font-bold text-ink">{user.matchesPlayed}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Partidas</p>
        </div>
        <div className="rounded-xl bg-white/5 p-3 text-center">
          <p className="font-mono text-lg font-bold text-ink">{winRatePercent(user)}%</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Vitórias</p>
        </div>
      </div>
    </motion.div>
  );
}
