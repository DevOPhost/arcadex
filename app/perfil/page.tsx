import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileBadges from "@/components/ProfileBadges";
import RealGameRecords from "@/components/RealGameRecords";
import ProfileStatsByGame from "@/components/ProfileStatsByGame";
import MatchHistory from "@/components/MatchHistory";
import { getCurrentProfile } from "@/lib/server/profiles";

export const metadata: Metadata = {
  title: "Perfil — ArcadeX",
  description: "Perfil do jogador: estatísticas, medalhas e histórico de partidas.",
};

export default async function PerfilPage() {
  const { user } = await getCurrentProfile();
  const trackedGameIds = Array.from(
    new Set([...user.favoriteGameIds, ...user.recentGameIds])
  );

  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-7xl space-y-6 px-6 py-12">
        <ProfileHeader user={user} />
        <ProfileBadges />

        {/* Real records come first — they show what the user actually played */}
        <RealGameRecords />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Mocked extended stats for favorite/recent games */}
          <ProfileStatsByGame gameIds={trackedGameIds} />
          <MatchHistory />
        </div>
      </section>

      <Footer />
    </main>
  );
}
