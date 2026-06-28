"use client";

import { motion } from "framer-motion";
import { Play, Compass } from "lucide-react";
import CartridgeCard from "./CartridgeCard";
import { cartridgeGames } from "@/lib/games-data";

const PARTICLES = [
  { top: "12%", left: "8%", delay: 0 },
  { top: "70%", left: "4%", delay: 1.2 },
  { top: "20%", left: "92%", delay: 0.6 },
  { top: "55%", left: "88%", delay: 1.8 },
  { top: "85%", left: "20%", delay: 0.3 },
  { top: "8%", left: "45%", delay: 2.1 },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* ambient glow blobs */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full bg-violet/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-20 h-[28rem] w-[28rem] rounded-full bg-cyan/15 blur-[120px]" />

      {/* discreet floating particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="pointer-events-none absolute h-1 w-1 rounded-full bg-ink/40 animate-float"
          style={{ top: p.top, left: p.left, animationDelay: `${p.delay}s` }}
        />
      ))}

      {/* CRT scanline + grain texture over the whole hero */}
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />
      <div className="pointer-events-none absolute inset-0 grain" />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-6 pb-28 pt-20 md:grid-cols-[1.1fr_0.9fr] md:pt-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted"
          >
            <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-cyan" />
            Temporada 01 · ao vivo agora
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 font-display text-6xl font-semibold leading-[0.95] tracking-tight text-ink sm:text-7xl lg:text-8xl"
          >
            <span className="text-glow-violet">Arcade</span>
            <span className="text-cyan text-glow-cyan">X</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-md font-display text-2xl font-medium text-ink/90 sm:text-3xl"
          >
            Vários jogos. Um só universo competitivo.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-4 max-w-md font-body text-base leading-relaxed text-muted"
          >
            Clássicos reinventados, ranking competitivo e progressão de verdade.
            Entre, escolha um cartucho e comece sua sequência de vitórias.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a
              href="#jogos"
              className="group flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <Play className="h-4 w-4" strokeWidth={2.5} />
              Jogar agora
            </a>
            <a
              href="/jogos"
              className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-body text-sm font-semibold text-ink transition hover:border-cyan/60 hover:text-cyan"
            >
              <Compass className="h-4 w-4" strokeWidth={2.5} />
              Explorar jogos
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 flex items-center gap-6 font-mono text-xs text-muted"
          >
            <span><span className="text-ink">18</span> jogos</span>
            <span className="h-3 w-px bg-white/15" />
            <span><span className="text-ink">42k</span> partidas hoje</span>
            <span className="h-3 w-px bg-white/15" />
            <span><span className="text-ink">100%</span> grátis</span>
          </motion.div>
        </div>

        {/* cartridge rack — the signature element */}
        <div className="relative flex items-center justify-center md:justify-end">
          <div className="relative flex items-center">
            {cartridgeGames.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 24, rotate: 0 }}
                animate={{ opacity: 1, y: 0, rotate: (i - 1) * 6 }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.12 }}
                style={{ marginLeft: i === 0 ? 0 : -56, zIndex: 10 - i }}
                className="origin-bottom"
              >
                <CartridgeCard game={game} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
