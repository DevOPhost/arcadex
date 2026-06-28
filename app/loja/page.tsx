import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShopView from "@/components/ShopView";

export const metadata: Metadata = {
  title: "Loja — ArcadeX",
  description: "Troque seus X-Coins por avatares, molduras, temas e efeitos cosméticos.",
};

export default function LojaPage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 pb-6 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">Loja cosmetica</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl font-semibold text-ink sm:text-6xl">
          Monte um visual que pareca seu.
        </h1>
        <p className="mt-4 max-w-2xl font-body text-base leading-relaxed text-muted">
          Avatares, molduras, temas, badges e efeitos de vitoria. Tudo cosmetico,
          sem vantagem injusta nas partidas.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <ShopView />
      </section>

      <Footer />
    </main>
  );
}
