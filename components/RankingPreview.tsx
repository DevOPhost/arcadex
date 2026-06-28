"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Crown } from "lucide-react";
import Avatar from "./Avatar";
import { sortedRanking } from "@/lib/ranking-data";

const topPlayers = sortedRanking("semanal").slice(0, 5);

export default function RankingPreview() {
  return (
    <section id="ranking" className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet">Competição</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Ranking semanal
          </h2>
          <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-muted">
            Toda pontuação conta. Suba no ranking geral, no ranking por jogo
            ou na sequência de vitórias — e veja seu nome brilhar entre os
            melhores da semana.
          </p>
          <Link
            href="/ranking"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 font-body text-sm font-semibold text-ink transition hover:border-violet/60 hover:text-violet"
          >
            Ver ranking completo
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="glass rounded-2xl p-3"
        >
          {topPlayers.map((p, i) => (
            <div
              key={p.name}
              className={`flex items-center gap-4 rounded-xl px-4 py-3 ${i === 0 ? "bg-white/5" : ""}`}
            >
              <span className="w-5 font-mono text-sm text-muted">{i + 1}</span>
              <Avatar initials={p.name.slice(0, 2).toUpperCase()} gradient={p.avatarGradient} size="md" />
              <span className="flex-1 font-body text-sm font-medium text-ink">
                {p.name}
                {p.isCurrentUser && (
                  <span className="ml-2 rounded-full bg-violet/20 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-violet">
                    Você
                  </span>
                )}
              </span>
              {i === 0 && <Crown className="h-4 w-4 text-amber" />}
              <span className="font-mono text-sm text-muted">
                {p.weeklyScore.toLocaleString("pt-BR")} pts
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
