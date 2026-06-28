import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GameDetailView from "@/components/GameDetailView";
import { games, getGameById } from "@/lib/games-data";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.id }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const game = getGameById(params.slug);
  if (!game) return {};
  return {
    title: `${game.name} — ArcadeX`,
    description: game.tagline,
  };
}

export default function GamePage({ params }: { params: { slug: string } }) {
  const game = getGameById(params.slug);
  if (!game) notFound();

  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <section className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:py-12">
        <GameDetailView gameId={game.id} />
      </section>
      <Footer />
    </main>
  );
}
