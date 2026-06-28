import { hashTo } from "./hash";

export type GameStat = {
  gameId: string;
  matches: number;
  wins: number;
  bestScore: number;
};

export function statsForGame(playerName: string, gameId: string): GameStat {
  const matches = hashTo(`${playerName}-${gameId}-matches`, 12, 90);
  const wins = Math.round(matches * (hashTo(`${playerName}-${gameId}-rate`, 35, 75) / 100));
  const bestScore = hashTo(`${playerName}-${gameId}-score`, 800, 32000);
  return { gameId, matches, wins, bestScore };
}
