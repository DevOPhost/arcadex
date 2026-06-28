import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SettingsView from "@/components/SettingsView";
import { getCurrentProfile } from "@/lib/server/profiles";

export const metadata: Metadata = {
  title: "Configurações — ArcadeX",
  description: "Notificações, acessibilidade e dados da sua conta na ArcadeX.",
};

export default async function ConfiguracoesPage() {
  const { user, email, isRealSession } = await getCurrentProfile();

  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-2xl px-6 pb-6 pt-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Configurações</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink">Sua conta</h1>
        <p className="mt-4 font-body text-base leading-relaxed text-muted">
          Ajuste notificações, acessibilidade e os dados da sua conta.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-6 pb-24 pt-6">
        <SettingsView user={user} email={email} isRealSession={isRealSession} />
      </section>

      <Footer />
    </main>
  );
}
