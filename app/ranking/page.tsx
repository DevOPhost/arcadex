import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Ticker from "@/components/Ticker";
import Footer from "@/components/Footer";
import RankingTable from "@/components/RankingTable";

export const metadata: Metadata = {
  title: "Ranking — ArcadeX",
  description: "Ranking geral, semanal, mensal, por jogo, de vitórias e de sequência da ArcadeX.",
};

export default function RankingPage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <Ticker />

      <section className="mx-auto max-w-7xl px-6 pb-6 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet">Competição</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
          Ranking da ArcadeX
        </h1>
        <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-muted">
          Toda pontuação conta. Acompanhe o ranking geral, semanal, mensal,
          por jogo, de vitórias e de sequência.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <RankingTable />
      </section>

      <Footer />
    </main>
  );
}
