export type Match = {
  id: string;
  gameId: string;
  result: "Vitória" | "Derrota";
  score: number;
  when: string;
};

export const matchHistory: Match[] = [
  { id: "h1", gameId: "snake-neon", result: "Vitória", score: 18420, when: "Hoje" },
  { id: "h2", gameId: "xadrez-rapido", result: "Vitória", score: 980, when: "Hoje" },
  { id: "h3", gameId: "quiz-battle", result: "Derrota", score: 640, when: "Ontem" },
  { id: "h4", gameId: "campo-minado-cyber", result: "Vitória", score: 2110, when: "Ontem" },
  { id: "h5", gameId: "2048-evolution", result: "Vitória", score: 14336, when: "há 2 dias" },
  { id: "h6", gameId: "lig4-turbo", result: "Derrota", score: 0, when: "há 3 dias" },
  { id: "h7", gameId: "snake-neon", result: "Vitória", score: 9870, when: "há 4 dias" },
];
