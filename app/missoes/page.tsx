import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MissionsView from "@/components/MissionsView";

export const metadata: Metadata = {
  title: "Missões — ArcadeX",
  description: "Missões diárias e semanais para ganhar XP extra na ArcadeX.",
};

export default function MissoesPage() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 pb-6 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-violet">Missões</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
          Suas missões
        </h1>
        <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-muted">
          Complete missões diárias e semanais para ganhar XP extra e subir
          de nível mais rápido.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-6">
        <MissionsView />
      </section>

      <Footer />
    </main>
  );
}
