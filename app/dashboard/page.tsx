import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DashboardHero from "@/components/DashboardHero";
import StatsOverview from "@/components/StatsOverview";
import XpProgress from "@/components/XpProgress";
import DailyMissions from "@/components/DailyMissions";
import RecentAchievements from "@/components/RecentAchievements";
import RankingSnapshot from "@/components/RankingSnapshot";
import MyGames from "@/components/MyGames";
import { getCurrentProfile } from "@/lib/server/profiles";

export const metadata: Metadata = {
  title: "Dashboard — ArcadeX",
  description: "Seu painel de jogador: progresso, missões, conquistas e ranking.",
};

export default async function DashboardPage() {
  const { user } = await getCurrentProfile();

  return (
    <main className="min-h-screen bg-void">
      <Navbar />

      <section className="mx-auto max-w-7xl space-y-6 px-6 py-12">
        <DashboardHero user={user} />

        <StatsOverview user={user} />

        <XpProgress
          level={user.level}
          xpIntoLevel={user.xpIntoLevel}
          xpForLevel={user.xpForLevel}
        />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <DailyMissions />
          <div className="space-y-6">
            <RankingSnapshot user={user} />
            <RecentAchievements />
          </div>
        </div>

        <MyGames
          favoriteGameIds={user.favoriteGameIds}
          recentGameIds={user.recentGameIds}
        />
      </section>

      <Footer />
    </main>
  );
}
