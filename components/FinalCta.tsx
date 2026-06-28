"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Zap } from "lucide-react";

export default function FinalCta() {
  return (
    <section id="criar-conta" className="relative mx-auto max-w-7xl px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-panel px-8 py-16 text-center sm:px-16"
      >
        <div className="pointer-events-none absolute inset-0 scanlines opacity-30" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-violet/25 blur-[100px]" />

        <span className="relative inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-amber animate-flicker">
          <Zap className="h-3.5 w-3.5" />
          Insira sua ficha
        </span>

        <h2 className="relative mt-4 font-display text-3xl font-semibold text-ink sm:text-5xl">
          Sua sequência de vitórias
          <br /> começa agora
        </h2>
        <p className="relative mx-auto mt-4 max-w-md font-body text-sm text-muted">
          Crie sua conta gratuita, monte seu perfil e comece a subir no
          ranking ainda hoje.
        </p>

        <Link
          href="/cadastro"
          className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-violet px-8 py-3.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
        >
          Criar conta gratuita
        </Link>
      </motion.div>
    </section>
  );
}
