"use client";

import type { CSSProperties } from "react";
import type { Game } from "@/lib/games-data";
import { getGameVisual, type GameMotif } from "@/lib/game-visuals";

type GameCoverArtProps = {
  game: Game;
  variant?: "card" | "hero" | "mini";
  className?: string;
  showTitle?: boolean;
};

function cells(count: number) {
  return Array.from({ length: count }, (_, index) => index);
}

function Motif({ motif }: { motif: GameMotif }) {
  if (motif === "snake") {
    return (
      <div className="flex items-center gap-1.5">
        {cells(7).map((cell) => (
          <span
            key={cell}
            className="h-5 w-5 rounded-md border border-white/15"
            style={{ background: cell === 6 ? "var(--highlight)" : "var(--primary)", opacity: cell === 0 ? 0.35 : 0.95 }}
          />
        ))}
      </div>
    );
  }

  if (motif === "blocks") {
    return (
      <div className="grid w-32 grid-cols-3 gap-1.5">
        {[2, 4, 8, 16, 32, 64].map((tile, index) => (
          <span
            key={tile}
            className="flex aspect-square items-center justify-center rounded-lg border border-white/15 font-mono text-[10px] font-bold text-void"
            style={{ background: index % 2 ? "var(--secondary)" : "var(--primary)" }}
          >
            {tile}
          </span>
        ))}
      </div>
    );
  }

  if (motif === "checkers" || motif === "chess") {
    return (
      <div className="grid w-32 grid-cols-4 overflow-hidden rounded-xl border border-white/15">
        {cells(16).map((cell) => (
          <span
            key={cell}
            className="aspect-square"
            style={{ background: (cell + Math.floor(cell / 4)) % 2 ? "rgba(255,255,255,0.11)" : "var(--field)" }}
          >
            {(cell === 5 || cell === 10 || (motif === "chess" && cell === 6)) && (
              <span className="m-auto mt-2 block h-4 w-4 rounded-full" style={{ background: cell === 10 ? "var(--highlight)" : "var(--primary)" }} />
            )}
          </span>
        ))}
      </div>
    );
  }

  if (motif === "word" || motif === "secret") {
    const letters = motif === "secret" ? ["A", "R", "C", "A", "D", "E"] : ["X", "P", "A", "L", "A", "V", "R", "A", "S"];
    return (
      <div className="grid w-36 grid-cols-3 gap-1.5">
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className="flex aspect-square items-center justify-center rounded-md border border-white/15 bg-white/8 font-mono text-xs font-bold text-ink"
            style={{ color: index % 3 === 0 ? "var(--primary)" : "var(--ink)" }}
          >
            {letter}
          </span>
        ))}
      </div>
    );
  }

  if (motif === "radar") {
    return (
      <div className="relative h-32 w-32 rounded-full border border-cyan/30">
        <span className="absolute inset-5 rounded-full border border-white/15" />
        <span className="absolute inset-10 rounded-full border border-white/10" />
        <span className="absolute left-1/2 top-0 h-full w-px bg-cyan/30" />
        <span className="absolute top-1/2 h-px w-full bg-cyan/30" />
        <span className="absolute left-1/2 top-1/2 h-14 w-1 origin-top -rotate-45 rounded-full bg-cyan" />
      </div>
    );
  }

  if (motif === "maze") {
    return (
      <div className="grid w-36 grid-cols-6 gap-1">
        {cells(36).map((cell) => (
          <span
            key={cell}
            className="h-4 rounded-sm"
            style={{ background: [0, 1, 7, 13, 14, 20, 26, 27, 33, 34, 35].includes(cell) ? "var(--primary)" : "rgba(255,255,255,0.08)" }}
          />
        ))}
      </div>
    );
  }

  if (motif === "reflex") {
    return (
      <div className="relative flex h-32 w-32 items-center justify-center rounded-2xl border border-white/15">
        <span className="absolute h-20 w-20 rounded-2xl border border-white/15" />
        <span className="absolute h-10 w-10 rounded-xl" style={{ background: "var(--primary)" }} />
        <span className="absolute right-4 top-4 h-3 w-3 rounded-full" style={{ background: "var(--highlight)" }} />
      </div>
    );
  }

  if (motif === "tower") {
    return (
      <div className="flex h-36 w-32 flex-col-reverse items-center gap-1">
        {cells(7).map((cell) => (
          <span
            key={cell}
            className="h-4 rounded-md border border-white/15"
            style={{ width: `${90 - cell * 7}%`, background: cell % 2 ? "var(--secondary)" : "var(--primary)" }}
          />
        ))}
      </div>
    );
  }

  if (motif === "connect" || motif === "dots" || motif === "grid" || motif === "mines" || motif === "quiz" || motif === "memory") {
    return (
      <div className="grid w-36 grid-cols-4 gap-2">
        {cells(16).map((cell) => (
          <span
            key={cell}
            className="aspect-square rounded-lg border border-white/15"
            style={{
              background:
                motif === "mines" && [2, 9, 14].includes(cell)
                  ? "var(--highlight)"
                  : [0, 5, 10, 15].includes(cell)
                    ? "var(--primary)"
                    : [3, 6, 12].includes(cell)
                      ? "var(--secondary)"
                      : "rgba(255,255,255,0.08)",
              borderRadius: motif === "connect" || motif === "dots" ? "999px" : undefined,
            }}
          />
        ))}
      </div>
    );
  }

  return null;
}

export default function GameCoverArt({ game, variant = "card", className = "", showTitle = false }: GameCoverArtProps) {
  const visual = getGameVisual(game.id, game.accent);
  const Icon = game.icon;
  const style = {
    "--primary": visual.primary,
    "--secondary": visual.secondary,
    "--highlight": visual.highlight,
    "--field": visual.field,
    "--ink": "#F5F3FB",
  } as CSSProperties;
  const height = variant === "hero" ? "min-h-[300px] lg:min-h-[430px]" : variant === "mini" ? "h-20" : "h-52";

  return (
    <div
      className={`game-art relative overflow-hidden rounded-2xl border border-white/10 bg-void ${height} ${className}`}
      style={style}
    >
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${visual.field}, #0A0A12 52%, rgba(255,255,255,0.03))` }} />
      <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
      <div className="absolute left-0 top-0 h-1 w-full" style={{ background: `linear-gradient(90deg, ${visual.primary}, ${visual.secondary}, ${visual.highlight})` }} />
      <div className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
        {visual.texture}
      </div>
      <div className="relative z-10 flex h-full flex-col p-5">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink/80">
            {visual.short}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/8">
            <Icon className="h-4 w-4" style={{ color: visual.primary }} />
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Motif motif={visual.motif} />
        </div>
        {showTitle && (
          <div className="mt-auto">
            <p className="font-display text-3xl font-semibold text-ink">{game.name}</p>
            <p className="mt-1 max-w-md font-body text-sm text-muted">{game.tagline}</p>
          </div>
        )}
      </div>
    </div>
  );
}
