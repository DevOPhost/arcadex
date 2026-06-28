"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";
import { games, categories, type Category } from "@/lib/games-data";
import GameLibraryCard from "./GameLibraryCard";
import GameCoverArt from "./GameCoverArt";

type Filter = "Todos" | Category;

const FILTERS: Filter[] = ["Todos", ...categories];

export default function GamesLibraryView() {
  const [filter, setFilter] = useState<Filter>("Todos");
  const [query, setQuery] = useState("");
  const highlighted = games.find((game) => game.id === "snake-neon") ?? games[0];

  const visible = useMemo(() => {
    return games.filter((game) => {
      const matchesFilter = filter === "Todos" || game.category === filter;
      const matchesQuery = game.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-3xl border border-white/8 bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Catálogo ArcadeX</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink">Escolha seu próximo cartucho</h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted">
            Cada jogo tem mesa, ritmo e identidade própria. Filtre por estilo ou procure direto pelo nome.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={`rounded-2xl border px-4 py-3 text-left transition ${
                  filter === category ? "border-cyan/40 bg-cyan/10 text-ink" : "border-white/10 bg-white/[0.03] text-muted hover:border-white/25 hover:text-ink"
                }`}
              >
                <span className="font-display text-sm font-semibold">{category}</span>
                <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider">
                  {games.filter((game) => game.category === category).length} jogos
                </span>
              </button>
            ))}
          </div>
        </div>

        <GameCoverArt game={highlighted} variant="hero" showTitle className="min-h-[320px]" />
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition ${
                filter === option
                  ? "border-violet bg-violet/15 text-ink"
                  : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar jogo..."
            className="w-full rounded-full border border-white/10 bg-panel py-2 pl-10 pr-4 font-body text-sm text-ink placeholder:text-muted focus:border-cyan/50"
          />
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted">
        <Sparkles className="h-3.5 w-3.5 text-amber" />
        {visible.length} de {games.length} jogos disponíveis
      </p>

      <motion.div layout className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((game, index) => (
            <GameLibraryCard key={game.id} game={game} index={index} />
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="mt-16 rounded-3xl border border-dashed border-white/10 bg-panel/40 py-16 text-center">
          <p className="font-display text-lg text-ink">Nenhum jogo encontrado</p>
          <p className="mt-2 font-body text-sm text-muted">
            Tente outra categoria ou um termo de busca diferente.
          </p>
        </div>
      )}
    </div>
  );
}
