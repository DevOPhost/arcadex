"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Play, Flame, Coins } from "lucide-react";
import Avatar from "./Avatar";
import { CurrentUser, winRatePercent } from "@/lib/user-data";
import { getGameById } from "@/lib/games-data";
import { useShopState } from "@/lib/useShopState";

export default function DashboardHero({ user }: { user: CurrentUser }) {
  const continueGame = getGameById(user.recentGameIds[0]);
  const { equippedItems } = useShopState(user.xCoins);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-6 rounded-2xl border border-white/8 bg-panel p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-4">
        <Avatar initials={user.avatarInitials} gradient={user.avatarGradient} size="lg" frame="circuit" />
        <div>
          <p className="font-display text-xl font-semibold text-ink">{user.name}</p>
          <p className="font-mono text-xs text-muted">@{user.handle} · {user.joinedLabel}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-violet">
              Nível {user.level}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-amber/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
              <Flame className="h-3 w-3" /> #{user.rankWeekly} na semana
            </span>
            <span className="rounded-full bg-cyan/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan">
              {winRatePercent(user)}% de vitórias
            </span>
            <Link
              href="/loja"
              className="flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink transition hover:bg-white/10"
            >
              <Coins className="h-3 w-3 text-amber" /> {user.xCoins.toLocaleString("pt-BR")}
            </Link>
          </div>
          {equippedItems.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {equippedItems.slice(0, 3).map((item) => (
                <span key={item.id} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-body text-[11px] text-muted">
                  {item.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <Link
        href={continueGame ? `/jogos/${continueGame.id}` : "/jogos"}
        className="flex items-center justify-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90 sm:justify-start"
      >
        <Play className="h-4 w-4" strokeWidth={2.5} />
        {continueGame ? `Continuar em ${continueGame.name}` : "Escolher primeiro jogo"}
      </Link>
    </motion.div>
  );
}
