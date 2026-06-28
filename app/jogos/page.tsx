import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Ticker from "@/components/Ticker";
import Footer from "@/components/Footer";
import GamesLibraryView from "@/components/GamesLibraryView";

export const metadata: Metadata = {
  title: "Biblioteca de jogos — ArcadeX",
  description: "Os 18 jogos da ArcadeX: clássicos reinventados em estratégia, raciocínio, palavras e arcade.",
};

export default function JogosPage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <Ticker />

      <section className="mx-auto max-w-7xl px-6 pb-8 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Biblioteca premium</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold text-ink sm:text-6xl">
          Uma prateleira inteira de arenas jogáveis.
        </h1>
        <p className="mt-4 max-w-2xl font-body text-base leading-relaxed text-muted">
          Dezoito clássicos reinventados, cada um com mesa própria, ritmo próprio
          e recordes pensados para a sua mecânica.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <GamesLibraryView />
      </section>

      <Footer />
    </main>
  );
}
