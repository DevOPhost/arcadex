export type Mission = {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardXp: number;
  frequency: "Diária" | "Semanal";
  gameId?: string;
};

export const missions: Mission[] = [
  {
    id: "m1",
    title: "Jogue 3 partidas hoje",
    description: "Vale para qualquer jogo da biblioteca.",
    progress: 3,
    target: 3,
    rewardXp: 50,
    frequency: "Diária",
  },
  {
    id: "m2",
    title: "Vença uma partida de Snake Neon",
    description: "Sobreviva até o fim sem colidir.",
    progress: 1,
    target: 1,
    rewardXp: 80,
    frequency: "Diária",
    gameId: "snake-neon",
  },
  {
    id: "m3",
    title: "Resolva 2 puzzles no Xadrez Rápido",
    description: "Puzzles de xeque-mate contam em dobro.",
    progress: 1,
    target: 2,
    rewardXp: 100,
    frequency: "Diária",
    gameId: "xadrez-rapido",
  },
  {
    id: "m5",
    title: "Complete uma partida de Memória Quest",
    description: "Vale qualquer dificuldade.",
    progress: 0,
    target: 1,
    rewardXp: 60,
    frequency: "Diária",
    gameId: "memoria-quest",
  },
  {
    id: "m6",
    title: "Marque 300 pontos no Snake Neon",
    description: "Em uma única partida, sem reiniciar.",
    progress: 0,
    target: 1,
    rewardXp: 90,
    frequency: "Diária",
    gameId: "snake-neon",
  },
  {
    id: "m4",
    title: "Jogue 5 jogos diferentes na semana",
    description: "Cada jogo novo conta uma vez.",
    progress: 3,
    target: 5,
    rewardXp: 150,
    frequency: "Semanal",
  },
  {
    id: "m7",
    title: "Acerte 10 perguntas no Quiz Battle",
    description: "Pode ser em partidas diferentes.",
    progress: 6,
    target: 10,
    rewardXp: 120,
    frequency: "Semanal",
    gameId: "quiz-battle",
  },
  {
    id: "m8",
    title: "Jogue todos os dias da semana",
    description: "Mantenha sua sequência ativa.",
    progress: 4,
    target: 7,
    rewardXp: 200,
    frequency: "Semanal",
  },
];
