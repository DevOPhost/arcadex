import { rankingPlayers } from "./ranking-data";
import { hashTo } from "./hash";
import { games } from "./games-data";

export const adminKpis = {
  totalPlayers: 18420,
  matchesToday: 6214,
  publishedGames: games.length,
  xCoinsInCirculation: 8_240_500,
};

export type AdminUserRow = {
  name: string;
  level: number;
  matches: number;
  score: number;
  status: "Ativo" | "Inativo";
};

export const adminUsers: AdminUserRow[] = rankingPlayers.map((p) => ({
  name: p.name,
  level: p.level,
  matches: hashTo(`${p.name}-totalMatches`, 80, 480),
  score: p.score,
  status: hashTo(`${p.name}-status`, 0, 10) > 1 ? "Ativo" : "Inativo",
}));

export const topPlayedGames = [...games]
  .map((g) => ({ game: g, plays: hashTo(`${g.id}-plays-today`, 200, 4200) }))
  .sort((a, b) => b.plays - a.plays)
  .slice(0, 6);
