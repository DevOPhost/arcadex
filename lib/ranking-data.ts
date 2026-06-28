import { hashTo } from "./hash";

export type RankingPlayer = {
  name: string;
  avatarGradient: string;
  level: number;
  score: number;
  weeklyScore: number;
  monthlyScore: number;
  wins: number;
  winStreak: number;
  isCurrentUser?: boolean;
};

export const rankingPlayers: RankingPlayer[] = [
  { name: "kaiqueRC", avatarGradient: "from-cyan to-violet", level: 31, score: 41820, weeklyScore: 6210, monthlyScore: 24110, wins: 244, winStreak: 9 },
  { name: "luna.codes", avatarGradient: "from-violet to-cyan", level: 28, score: 38990, weeklyScore: 5870, monthlyScore: 21870, wins: 221, winStreak: 4 },
  { name: "ph_arcade", avatarGradient: "from-cyan to-amber", level: 27, score: 35640, weeklyScore: 7120, monthlyScore: 20410, wins: 209, winStreak: 12 },
  { name: "Marina Castro", avatarGradient: "from-amber to-violet", level: 24, score: 32940, weeklyScore: 8340, monthlyScore: 19200, wins: 198, winStreak: 6, isCurrentUser: true },
  { name: "rafa.dev", avatarGradient: "from-violet to-amber", level: 23, score: 29870, weeklyScore: 4980, monthlyScore: 17650, wins: 176, winStreak: 3 },
  { name: "thiagoBR", avatarGradient: "from-amber to-cyan", level: 22, score: 27310, weeklyScore: 4510, monthlyScore: 16330, wins: 165, winStreak: 2 },
  { name: "bia_pixel", avatarGradient: "from-cyan to-violet", level: 21, score: 25980, weeklyScore: 5230, monthlyScore: 15870, wins: 158, winStreak: 7 },
  { name: "andre.exe", avatarGradient: "from-violet to-cyan", level: 20, score: 24150, weeklyScore: 3870, monthlyScore: 14260, wins: 149, winStreak: 1 },
  { name: "yas_quantum", avatarGradient: "from-amber to-violet", level: 19, score: 22430, weeklyScore: 4120, monthlyScore: 13580, wins: 141, winStreak: 5 },
  { name: "pedro_lvl99", avatarGradient: "from-cyan to-amber", level: 18, score: 20870, weeklyScore: 3340, monthlyScore: 12490, wins: 132, winStreak: 0 },
  { name: "carol.rb", avatarGradient: "from-violet to-amber", level: 17, score: 19260, weeklyScore: 3010, monthlyScore: 11320, wins: 124, winStreak: 2 },
  { name: "gus_arcade", avatarGradient: "from-amber to-cyan", level: 16, score: 17840, weeklyScore: 2760, monthlyScore: 10180, wins: 115, winStreak: 1 },
];

export type RankingTab = "geral" | "semanal" | "mensal" | "porJogo" | "vitorias" | "sequencia";

export function sortedRanking(tab: RankingTab, gameId?: string) {
  const list = [...rankingPlayers];

  if (tab === "semanal") return list.sort((a, b) => b.weeklyScore - a.weeklyScore);
  if (tab === "mensal") return list.sort((a, b) => b.monthlyScore - a.monthlyScore);
  if (tab === "vitorias") return list.sort((a, b) => b.wins - a.wins);
  if (tab === "sequencia") return list.sort((a, b) => b.winStreak - a.winStreak);
  if (tab === "porJogo" && gameId) {
    return list.sort(
      (a, b) => hashTo(`${b.name}-${gameId}`, 800, 32000) - hashTo(`${a.name}-${gameId}`, 800, 32000)
    );
  }
  return list.sort((a, b) => b.score - a.score);
}

export function gameScoreFor(playerName: string, gameId: string): number {
  return hashTo(`${playerName}-${gameId}`, 800, 32000);
}
