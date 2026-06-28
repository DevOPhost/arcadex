"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Clock, Swords, Users, ArrowUpRight, Trophy } from "lucide-react";
import { type Game, getRecordConfig } from "@/lib/games-data";
import { accentText, accentHoverBorder } from "@/lib/accent";
import GameCoverArt from "./GameCoverArt";

const MotionLink = motion(Link);

export default function GameLibraryCard({ game, index = 0 }: { game: Game; index?: number }) {
  const recordConfig = getRecordConfig(game.id);

  return (
    <MotionLink
      href={`/jogos/${game.id}`}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/8 bg-panel/95 p-3 transition hover:-translate-y-1 hover:bg-panel ${accentHoverBorder[game.accent]}`}
    >
      <GameCoverArt game={game} />

      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            {game.category}
          </p>
          {game.badge && (
            <span className={`rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${accentText[game.accent]}`}>
              {game.badge}
            </span>
          )}
        </div>

        <h3 className="mt-2 font-display text-xl font-semibold text-ink">{game.name}</h3>
        <p className="mt-2 min-h-[3rem] font-body text-sm leading-relaxed text-muted">{game.tagline}</p>

        <div className="mt-5 grid grid-cols-3 gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
          <span className="rounded-xl border border-white/8 bg-white/[0.03] px-2 py-2">
            <Clock className="mb-1 h-3 w-3" /> {game.avgTime}
          </span>
          <span className="rounded-xl border border-white/8 bg-white/[0.03] px-2 py-2">
            <Swords className="mb-1 h-3 w-3" /> {game.difficulty}
          </span>
          <span className="rounded-xl border border-white/8 bg-white/[0.03] px-2 py-2">
            <Users className="mb-1 h-3 w-3" /> {game.players.replace(" jogadores", "j.").replace(" jogador", "j.")}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-muted">
            <Trophy className="h-3.5 w-3.5 text-amber" />
            {recordConfig.recordLabel}
          </div>
          <span className="flex items-center gap-1 font-body text-sm font-medium text-ink opacity-70 transition group-hover:opacity-100">
            Jogar <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </MotionLink>
  );
}
