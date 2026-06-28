import Navbar from "@/components/Navbar";
import Ticker from "@/components/Ticker";
import Hero from "@/components/Hero";
import FeaturedGames from "@/components/FeaturedGames";
import ProgressionHud from "@/components/ProgressionHud";
import RankingPreview from "@/components/RankingPreview";
import AchievementsPreview from "@/components/AchievementsPreview";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-void">
      <Navbar />
      <Ticker />
      <Hero />
      <FeaturedGames />
      <ProgressionHud />
      <RankingPreview />
      <AchievementsPreview />
      <FinalCta />
      <Footer />
    </main>
  );
}
