"use client";

import { useState } from "react";
import { games, getGameById } from "@/lib/games-data";
import GameLibraryCard from "./GameLibraryCard";

const starterIds = ["snake-neon", "2048-evolution", "campo-minado-cyber", "quiz-battle"];

export default function MyGames({
  favoriteGameIds,
  recentGameIds,
}: {
  favoriteGameIds: string[];
  recentGameIds: string[];
}) {
  const hasPersonalGames = favoriteGameIds.length > 0 || recentGameIds.length > 0;
  const [tab, setTab] = useState<"favoritos" | "recentes">("favoritos");

  const ids = hasPersonalGames
    ? tab === "favoritos"
      ? favoriteGameIds
      : recentGameIds
    : starterIds;
  const list = ids.map(getGameById).filter((game): game is NonNullable<typeof game> => Boolean(game));
  const fallbackList = list.length ? list : games.slice(0, 4);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
            {hasPersonalGames ? "Seus jogos" : "Para comecar"}
          </p>
          {!hasPersonalGames && (
            <p className="mt-1 font-body text-sm text-muted">
              Sugestões para construir seu primeiro histórico.
            </p>
          )}
        </div>

        {hasPersonalGames && (
          <div className="flex gap-2">
            <button
              onClick={() => setTab("favoritos")}
              className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                tab === "favoritos" ? "bg-violet/15 text-violet" : "text-muted hover:text-ink"
              }`}
            >
              Favoritos
            </button>
            <button
              onClick={() => setTab("recentes")}
              className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                tab === "recentes" ? "bg-violet/15 text-violet" : "text-muted hover:text-ink"
              }`}
            >
              Recentes
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {fallbackList.map((game, index) => (
          <GameLibraryCard key={game.id} game={game} index={index} />
        ))}
      </div>
    </div>
  );
}
