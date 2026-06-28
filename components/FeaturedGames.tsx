"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredGames } from "@/lib/games-data";
import { accentText, accentHoverBorder } from "@/lib/accent";

const MotionLink = motion(Link);

export default function FeaturedGames() {
  return (
    <section id="jogos" className="relative mx-auto max-w-7xl px-6 py-24">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Biblioteca</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Jogos em destaque
          </h2>
        </div>
        <Link
          href="/jogos"
          className="hidden items-center gap-1 font-body text-sm font-medium text-muted transition hover:text-ink sm:flex"
        >
          Ver todos os 18 jogos
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featuredGames.map((game, i) => (
          <MotionLink
            href={`/jogos/${game.id}`}
            key={game.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            className={`group relative overflow-hidden rounded-2xl border border-white/8 bg-panel p-6 transition hover:-translate-y-1 ${accentHoverBorder[game.accent]}`}
          >
            <div className="flex items-start justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                {game.category}
              </p>
              {game.badge && (
                <span className={`font-mono text-[10px] uppercase tracking-wider ${accentText[game.accent]}`}>
                  {game.badge}
                </span>
              )}
            </div>

            <h3 className="mt-4 font-display text-xl font-semibold text-ink">
              {game.name}
            </h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted">
              {game.tagline}
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4 font-mono text-[10px] uppercase tracking-wider text-muted">
              <span>{game.difficulty}</span>
              <span className="flex items-center gap-1 text-ink opacity-0 transition group-hover:opacity-100">
                Jogar <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </MotionLink>
        ))}
      </div>
    </section>
  );
}
