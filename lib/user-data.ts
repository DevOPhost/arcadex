export type CurrentUser = {
  name: string;
  handle: string;
  bio: string;
  avatarInitials: string;
  avatarGradient: string;
  level: number;
  xpIntoLevel: number;
  xpForLevel: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  rankGeneral: number;
  rankWeekly: number;
  xCoins: number;
  favoriteGameIds: string[];
  recentGameIds: string[];
  joinedLabel: string;
};

export const currentUser: CurrentUser = {
  name: "Jogador ArcadeX",
  handle: "jogador",
  bio: "Escolha um jogo, salve seu progresso e construa seu perfil competitivo.",
  avatarInitials: "AX",
  avatarGradient: "from-cyan to-violet",
  level: 1,
  xpIntoLevel: 0,
  xpForLevel: 1000,
  matchesPlayed: 0,
  wins: 0,
  losses: 0,
  rankGeneral: 0,
  rankWeekly: 0,
  xCoins: 0,
  favoriteGameIds: [],
  recentGameIds: [],
  joinedLabel: "Novo jogador",
};

export function winRatePercent(u: CurrentUser): number {
  if (u.matchesPlayed === 0) return 0;
  return Math.round((u.wins / u.matchesPlayed) * 100);
}
