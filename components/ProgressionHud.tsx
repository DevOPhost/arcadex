"use client";

import { motion } from "framer-motion";
import { Joystick, Zap, TrendingUp, Trophy } from "lucide-react";

const LOOP = [
  { icon: Joystick, label: "Jogue", value: "+10 XP", detail: "por partida", accent: "text-cyan" },
  { icon: Zap, label: "Ganhe XP", value: "+150 XP", detail: "por conquista", accent: "text-violet" },
  { icon: TrendingUp, label: "Suba de nível", value: "Nv. 24", detail: "desbloqueia temas", accent: "text-amber" },
  { icon: Trophy, label: "Domine o ranking", value: "Top 10", detail: "ranking semanal", accent: "text-cyan" },
];

export default function ProgressionHud() {
  return (
    <section className="relative border-y border-white/5 bg-panel/40 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Loop de progressão</p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Cada partida te leva mais longe
        </h2>

        <div className="relative mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-0 right-0 top-[2.6rem] hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent lg:block" />

          {LOOP.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative rounded-2xl border border-white/8 bg-void/60 p-6"
            >
              <step.icon className={`h-5 w-5 ${step.accent}`} strokeWidth={2} />
              <p className="mt-4 font-mono text-2xl font-bold text-ink">{step.value}</p>
              <p className="mt-1 font-display text-sm font-semibold text-ink/90">{step.label}</p>
              <p className="mt-0.5 font-body text-xs text-muted">{step.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
