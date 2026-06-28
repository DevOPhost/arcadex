import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2, Sparkles, TrendingUp, Trophy, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { games, categories } from "@/lib/games-data";

export const metadata: Metadata = {
  title: "Sobre — ArcadeX",
  description: "O que é a ArcadeX, como ela funciona e com o que foi construída.",
};

const VALUES = [
  {
    icon: Sparkles,
    title: "Clássicos reinventados",
    text: "Jogo da velha, 2048, campo minado e outros clássicos, com visual e ritmo modernos.",
  },
  {
    icon: TrendingUp,
    title: "Progressão de verdade",
    text: "XP, níveis, missões e conquistas — cada partida te leva mais longe, não só o placar.",
  },
  {
    icon: Trophy,
    title: "Comunidade competitiva",
    text: "Ranking geral, semanal, mensal e por jogo, com seu nome disputando o topo.",
  },
  {
    icon: Users,
    title: "Feito pra jogar todo dia",
    text: "Partidas rápidas, mobile-friendly, com desafios diários pra manter a sequência viva.",
  },
];

const STACK = ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"];

export default function SobrePage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-3xl px-6 pb-10 pt-16 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Sobre</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
          Vários jogos, um só universo competitivo
        </h1>
        <p className="mx-auto mt-5 max-w-xl font-body text-base leading-relaxed text-muted">
          A ArcadeX nasceu pra ser mais do que um monte de jogos soltos: é
          uma plataforma com identidade própria, onde clássicos casuais
          ganham progressão, ranking e personalidade.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-2xl border border-white/8 bg-panel p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/15">
                <v.icon className="h-5 w-5 text-violet" strokeWidth={2} />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-ink">{v.title}</p>
              <p className="mt-1.5 font-body text-sm leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/8 bg-panel p-8 sm:grid-cols-4">
          <div className="text-center">
            <p className="font-mono text-3xl font-bold text-ink">{games.length}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">Jogos</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-3xl font-bold text-ink">{categories.length}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">Categorias</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-3xl font-bold text-ink">100%</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">Grátis</p>
          </div>
          <div className="text-center">
            <p className="font-mono text-3xl font-bold text-ink">24/7</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">Ranking ao vivo</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Construído com</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {STACK.map((s) => (
            <span
              key={s}
              className="rounded-full border border-white/10 bg-panel px-3 py-1.5 font-mono text-xs text-ink/80"
            >
              {s}
            </span>
          ))}
        </div>
        <p className="mx-auto mt-4 max-w-md font-body text-xs text-muted">
          Um projeto em construção contínua — mecânica de jogo por mecânica
          de jogo, tela por tela.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="rounded-3xl border border-white/10 bg-panel px-8 py-12">
          <Gamepad2 className="mx-auto h-8 w-8 text-cyan" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
            Pronto pra entrar na arena?
          </h2>
          <Link
            href="/cadastro"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
          >
            Criar conta gratuita
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
