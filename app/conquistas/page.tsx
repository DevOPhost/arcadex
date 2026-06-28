import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AchievementsView from "@/components/AchievementsView";

export const metadata: Metadata = {
  title: "Conquistas — ArcadeX",
  description: "Todas as conquistas da ArcadeX: desbloqueadas e bloqueadas.",
};

export default function ConquistasPage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 pb-6 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Conquistas</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
          Cada vitória deixa uma marca
        </h1>
        <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-muted">
          Medalhas por desempenho, persistência e domínio de cada jogo da
          ArcadeX.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <AchievementsView />
      </section>

      <Footer />
    </main>
  );
}
