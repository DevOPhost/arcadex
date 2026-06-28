"use client";

import type { ReactNode } from "react";
import { Maximize2, ShieldCheck } from "lucide-react";
import type { Game } from "@/lib/games-data";
import { accentText } from "@/lib/accent";

export default function GameShell({
  game,
  recordLabel,
  recordValue,
  children,
}: {
  game: Game;
  recordLabel: string;
  recordValue: string;
  children: ReactNode;
}) {
  const Icon = game.icon;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0E0D18] shadow-2xl">
      <div className="flex flex-col gap-3 border-b border-white/8 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
            <Icon className={`h-4 w-4 ${accentText[game.accent]}`} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-ink">{game.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{game.mode}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
          <span className="rounded-full border border-cyan/20 bg-cyan/10 px-3 py-1 text-cyan">
            {recordLabel}: {recordValue}
          </span>
          <span className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-muted">
            <ShieldCheck className="h-3 w-3 text-cyan" /> Progresso protegido
          </span>
          <span className="hidden items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-muted sm:flex">
            <Maximize2 className="h-3 w-3" /> Mesa expandida
          </span>
        </div>
      </div>

      <div className="relative min-h-[580px] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.06),transparent_36%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)] p-3 sm:p-5 lg:min-h-[680px] lg:p-7">
        <div className="mx-auto flex min-h-[540px] w-full max-w-6xl items-center justify-center lg:min-h-[620px]">
          {children}
        </div>
      </div>
    </section>
  );
}
