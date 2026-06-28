import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-void">
      <Navbar />
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-amber">Game Over</p>
        <h1 className="mt-4 font-display text-7xl font-semibold text-ink text-glow-violet sm:text-8xl">
          404
        </h1>
        <p className="mt-4 font-body text-base text-muted">
          Essa fase não existe — ou ainda não foi lançada. Volte para a
          biblioteca e escolha outro jogo.
        </p>
        <Link
          href="/jogos"
          className="mt-8 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
        >
          Voltar para a biblioteca
        </Link>
      </section>
      <Footer />
    </main>
  );
}
