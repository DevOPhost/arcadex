"use client";

import { motion } from "framer-motion";
import { Trophy, Flame, Brain, Target, Lock, Crown } from "lucide-react";

const BADGES = [
  { icon: Trophy, label: "Primeira Vitória", unlocked: true, accent: "text-amber" },
  { icon: Flame, label: "Invencível x5", unlocked: true, accent: "text-violet" },
  { icon: Brain, label: "Gênio do 2048", unlocked: true, accent: "text-cyan" },
  { icon: Target, label: "Recordista do dia", unlocked: false, accent: "text-muted" },
  { icon: Crown, label: "Top 10 semanal", unlocked: false, accent: "text-muted" },
];

export default function AchievementsPreview() {
  return (
    <section id="conquistas" className="border-t border-white/5 bg-panel/40 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Conquistas</p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Cada vitória deixa uma marca
        </h2>

        <div className="mt-12 flex flex-wrap gap-6">
          {BADGES.map((b, i) => (
            <motion.div
              key={b.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="flex w-32 flex-col items-center gap-3 text-center"
            >
              <div
                className={`relative flex h-16 w-16 items-center justify-center rounded-full border ${
                  b.unlocked
                    ? "border-white/15 bg-void shadow-glow-violet"
                    : "border-white/8 bg-void/60"
                }`}
              >
                {b.unlocked ? (
                  <b.icon className={`h-6 w-6 ${b.accent}`} strokeWidth={2} />
                ) : (
                  <Lock className="h-5 w-5 text-muted/60" strokeWidth={2} />
                )}
              </div>
              <p className={`font-body text-xs font-medium ${b.unlocked ? "text-ink" : "text-muted/60"}`}>
                {b.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
