import type { LucideIcon } from "lucide-react";
import {
  Grid3x3,
  CircleDot,
  Crown,
  Type,
  Brain,
  Activity,
  Boxes,
  Bomb,
  Target,
  Radar,
  HelpCircle,
  Search,
  MoreHorizontal,
  Map,
  Route,
  KeyRound,
  Gauge,
  Layers,
} from "lucide-react";

export type Accent = "violet" | "cyan" | "amber";

export type Category = "Estratégia" | "Raciocínio" | "Palavras" | "Arcade";

export type RecordMode = "max" | "min";

export type RecordUnit =
  | "score"
  | "seconds"
  | "milliseconds"
  | "moves"
  | "shots"
  | "pieces"
  | "wins"
  | "streak"
  | "puzzles"
  | "blocks";

export type GameRecordConfig = {
  recordMode: RecordMode;
  recordUnit: RecordUnit;
  recordLabel: string;
};

export type Game = {
  id: string;
  name: string;
  category: Category;
  tagline: string;
  description: string;
  howTo: string[];
  difficulty: "Fácil" | "Médio" | "Difícil";
  avgTime: string;
  mode: string;
  players: "1 jogador" | "1-2 jogadores";
  bestRecordLabel: string;
  accent: Accent;
  icon: LucideIcon;
  featured?: boolean;
  badge?: "Novo" | "Popular" | "Desafio do dia";
};

const accents: Accent[] = ["violet", "cyan", "amber"];

const raw: Omit<Game, "accent">[] = [
  {
    id: "jogo-da-velha-x",
    name: "Jogo da Velha X",
    category: "Estratégia",
    tagline: "O clássico 3x3 com poderes: bloqueie, desfaça ou troque uma jogada.",
    description:
      "Jogo da velha 3x3 contra uma IA ou no modo 1x1 local, com linhas de vitória destacadas.",
    howTo: [
      "Escolha o modo: contra a IA ou 1x1 local",
      "Toque numa célula vazia para marcar sua jogada",
      "Alinhe três marcações em linha, coluna ou diagonal antes do adversário",
    ],
    difficulty: "Fácil",
    avgTime: "3 min",
    mode: "Solo (vs IA) ou 1x1 local",
    players: "1-2 jogadores",
    bestRecordLabel: "sequência de vitórias",
    icon: Grid3x3,
  },
  {
    id: "dama-elite",
    name: "Dama Elite",
    category: "Estratégia",
    tagline: "Dama clássica com dicas de movimento e replay de partida.",
    description:
      "Dama brasileira completa contra IA: captura obrigatória, promoção para dama e placar de progresso.",
    howTo: [
      "Clique em uma peça branca para selecioná-la",
      "Clique no destino para mover (capturas são obrigatórias)",
      "Peças que chegam ao fim viram damas",
      "Vença capturando ou bloqueando todas as peças da IA",
    ],
    difficulty: "Médio",
    avgTime: "12 min",
    mode: "Solo (vs IA) ou 1x1 local",
    players: "1-2 jogadores",
    bestRecordLabel: "vitórias seguidas",
    icon: CircleDot,
  },
  {
    id: "xadrez-rapido",
    name: "Xadrez Rápido",
    category: "Estratégia",
    tagline: "Puzzles diários de xeque-mate e partidas rápidas contra a IA.",
    description:
      "5 puzzles de xeque-mate com seleção e validação de lance: clique na peça e no destino correto para resolver cada um.",
    howTo: [
      "Selecione um puzzle pelo menu e leia a dica",
      "Clique na peça correta e depois na casa de destino",
      "O puzzle é validado automaticamente ao fazer a jogada",
      "Resolva todos os 5 puzzles para zerar a coleção",
    ],
    difficulty: "Difícil",
    avgTime: "8 min",
    mode: "Solo (vs IA) ou puzzles",
    players: "1-2 jogadores",
    bestRecordLabel: "puzzles resolvidos de 5",
    icon: Crown,
    badge: "Desafio do dia",
    featured: true,
  },
  {
    id: "forca-challenge",
    name: "Forca Challenge",
    category: "Palavras",
    tagline: "Dez categorias, dicas limitadas e uma palavra secreta por dia.",
    description:
      "A forca de sempre, com 5 categorias, teclado na tela e sequência de acertos.",
    howTo: [
      "Escolha uma categoria para sortear uma palavra",
      "Toque nas letras do teclado para tentar adivinhar",
      "Você tem 6 tentativas erradas antes de perder",
      "Acerte a palavra toda para manter sua sequência",
    ],
    difficulty: "Médio",
    avgTime: "4 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "sequência de acertos",
    icon: Type,
  },
  {
    id: "memoria-quest",
    name: "Memória Quest",
    category: "Raciocínio",
    tagline: "Fases progressivas com cartas temáticas e combos de acerto.",
    description:
      "Jogo da memória com três dificuldades, três temas visuais, sistema de combo e pontuação por acertos seguidos.",
    howTo: [
      "Escolha a dificuldade (6, 8 ou 12 pares) e um tema visual",
      "Vire duas cartas por vez para encontrar os pares iguais",
      "Acertos seguidos ativam o combo e multiplicam os pontos",
      "Termine com menos jogadas possível para ganhar 3 estrelas",
    ],
    difficulty: "Médio",
    avgTime: "5 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "estrelas na campanha",
    icon: Brain,
  },
  {
    id: "snake-neon",
    name: "Snake Neon",
    category: "Arcade",
    tagline: "Ritmo viciante, power-ups e trilhas de luz a cada curva.",
    description:
      "A cobrinha clássica com visual neon: controle por setas, WASD ou arraste o dedo na tela, com comida bônus cronometrada e velocidade progressiva.",
    howTo: [
      "Use as setas, WASD ou arraste o dedo para mudar de direção",
      "Coma a comida ciano para crescer e somar pontos",
      "Fique de olho na comida bônus âmbar — vale mais e some rápido",
      "Sobreviva sem bater na parede ou em você mesmo",
    ],
    difficulty: "Médio",
    avgTime: "3 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "recorde pessoal",
    icon: Activity,
    badge: "Popular",
    featured: true,
  },
  {
    id: "2048-evolution",
    name: "2048 Evolution",
    category: "Raciocínio",
    tagline: "Combos visuais e metas diárias no clássico de fusão de blocos.",
    description:
      "O 2048 com identidade própria: controle por setas, WASD ou arraste o dedo, com recorde por maior pontuação.",
    howTo: [
      "Use as setas, WASD ou arraste o dedo para mover as peças",
      "Peças de mesmo valor se fundem ao se encostarem",
      "Planeje os movimentos para não travar o tabuleiro",
      "Alcance a maior peça possível antes de travar",
    ],
    difficulty: "Médio",
    avgTime: "6 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "maior número alcançado",
    icon: Boxes,
    featured: true,
  },
  {
    id: "campo-minado-cyber",
    name: "Campo Minado Cyber",
    category: "Raciocínio",
    tagline: "Desarme armadilhas digitais contra o relógio.",
    description:
      "Campo minado com estética tecnológica: primeiro clique sempre seguro, modo bandeira para toque e recorde por menor tempo.",
    howTo: [
      "Toque numa célula para revelá-la — o primeiro clique nunca é uma mina",
      "Use os números como pista de quantas minas estão na vizinhança",
      "Clique com o botão direito ou ative o modo bandeira para marcar minas",
      "Revele todas as células seguras para vencer",
    ],
    difficulty: "Difícil",
    avgTime: "5 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "menor tempo",
    icon: Bomb,
    badge: "Novo",
    featured: true,
  },
  {
    id: "lig4-turbo",
    name: "Lig 4 Turbo",
    category: "Estratégia",
    tagline: "Quedas animadas e previsão de ameaça em tempo real.",
    description:
      "Quatro em linha moderno, com animação de queda das peças, IA com heurística de ataque/bloqueio e modo 1x1 local.",
    howTo: [
      "Escolha o modo: contra a IA ou 1x1 local",
      "Toque numa coluna para soltar sua peça",
      "A IA tenta vencer e bloquear suas ameaças automaticamente",
      "Forme uma sequência de quatro antes do adversário",
    ],
    difficulty: "Fácil",
    avgTime: "4 min",
    mode: "Solo (vs IA) ou 1x1 local",
    players: "1-2 jogadores",
    bestRecordLabel: "vitórias",
    icon: Target,
    featured: true,
  },
  {
    id: "batalha-naval-radar",
    name: "Batalha Naval Radar",
    category: "Estratégia",
    tagline: "Posicione a frota e acerte o adversário no radar animado.",
    description:
      "Batalha naval 10x10: posicione 5 navios, depois atire no radar inimigo alternando com a IA. Recorde pelo menor número de tiros para vencer.",
    howTo: [
      "Escolha a orientação e clique para posicionar cada navio",
      "Fase de batalha: clique no grid inimigo para atirar",
      "💥 = acerto · = água — os turnos se alternam com a IA",
      "Afunde toda a frota inimiga para vencer",
    ],
    difficulty: "Médio",
    avgTime: "10 min",
    mode: "Solo (vs IA) ou 1x1 local",
    players: "1-2 jogadores",
    bestRecordLabel: "tiros para vencer",
    icon: Radar,
  },
  {
    id: "quiz-battle",
    name: "Quiz Battle",
    category: "Palavras",
    tagline: "Combos de acertos e categorias que mudam a cada rodada.",
    description:
      "Quiz competitivo com 8 perguntas por rodada, 5 categorias, bônus de velocidade e combo por acertos seguidos.",
    howTo: [
      "Escolha uma resposta antes de o tempo acabar (15s por pergunta)",
      "Responder rápido dá bônus de velocidade",
      "Acertos seguidos ativam o combo e multiplicam os pontos",
      "Veja o detalhamento de cada questão na tela final",
    ],
    difficulty: "Médio",
    avgTime: "5 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "sequência de vitórias",
    icon: HelpCircle,
    featured: true,
  },
  {
    id: "caca-palavras-rush",
    name: "Caça-Palavras Rush",
    category: "Palavras",
    tagline: "Encontre as palavras escondidas antes que o tempo acabe.",
    description:
      "Caça-palavras 10x10 com clique e arraste para selecionar palavras escondidas horizontal e verticalmente.",
    howTo: [
      "Clique e arraste sobre as letras para selecionar uma palavra",
      "Palavras podem estar na horizontal ou vertical",
      "Encontre todas as palavras da categoria o mais rápido possível",
    ],
    difficulty: "Fácil",
    avgTime: "4 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "menor tempo",
    icon: Search,
  },
  {
    id: "pontinhos-arena",
    name: "Pontinhos Arena",
    category: "Estratégia",
    tagline: "Ligue os pontos, feche quadrados e domine o tabuleiro.",
    description:
      "Ligue pontos e feche quadrados contra IA ou 1x1 local num grid 5x5, com cadeia de capturas e IA heurística.",
    howTo: [
      "Clique em uma linha (horizontal ou vertical) entre dois pontos para desenhá-la",
      "Fechar um quadrado dá 1 ponto e outro turno",
      "A IA evita dar quadrados e tenta completar os seus",
      "Quem fechar mais quadrados vence",
    ],
    difficulty: "Médio",
    avgTime: "7 min",
    mode: "Solo (vs IA) ou 1x1 local",
    players: "1-2 jogadores",
    bestRecordLabel: "quadrados dominados",
    icon: MoreHorizontal,
  },
  {
    id: "resta-um-journey",
    name: "Resta Um Journey",
    category: "Raciocínio",
    tagline: "O clássico Resta Um em uma jornada de fases e mapas.",
    description:
      "Tabuleiro clássico de 33 casas: salte peças para eliminá-las com desfazer ilimitado. Recorde pelo menor número de peças restantes.",
    howTo: [
      "Clique em uma peça para selecioná-la",
      "Clique no destino de salto — a peça do meio é removida",
      "Use Desfazer para corrigir erros sem penalidade",
      "Tente deixar o mínimo de peças possível — o ideal é 1",
    ],
    difficulty: "Médio",
    avgTime: "6 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "peças restantes",
    icon: Map,
  },
  {
    id: "labirinto-diario",
    name: "Labirinto Diário",
    category: "Raciocínio",
    tagline: "Um labirinto novo todo dia — todo mundo compete no mesmo mapa.",
    description:
      "Labirinto gerado pela data de hoje (mesmo mapa para todos): navegue do canto superior esquerdo até o inferior direito.",
    howTo: [
      "Use setas ou WASD no teclado para mover",
      "Em mobile, use o D-pad que aparece abaixo do labirinto",
      "Chegue ao canto inferior direito (destaque ciano) para vencer",
      "Todos jogam o mesmo labirinto hoje — tempo é o que conta",
    ],
    difficulty: "Médio",
    avgTime: "3 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "menor tempo",
    icon: Route,
    badge: "Desafio do dia",
  },
  {
    id: "palavra-secreta-x",
    name: "Palavra Secreta X",
    category: "Palavras",
    tagline: "Tentativas limitadas para descobrir a palavra do dia.",
    description:
      "Adivinhe a palavra de 5 letras do dia em até 6 tentativas, com feedback de cor em cada letra.",
    howTo: [
      "Digite uma palavra de 5 letras e pressione ENTER",
      "Verde = letra certa na posição certa",
      "Amarelo = letra certa na posição errada",
      "Cinza = letra não está na palavra",
    ],
    difficulty: "Difícil",
    avgTime: "4 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "sequência diária",
    icon: KeyRound,
  },
  {
    id: "reflex-arena",
    name: "Reflex Arena",
    category: "Arcade",
    tagline: "Teste seu tempo de reação contra alvos e sequências de cor.",
    description:
      "5 rodadas de reflexo: clique no alvo colorido assim que aparecer. Antecipar conta como erro.",
    howTo: [
      "Aguarde o alvo colorido aparecer na tela",
      "Clique o mais rápido possível após ele aparecer",
      "Não clique antes do alvo aparecer (false start = penalidade)",
      "Seu recorde é a média das 5 rodadas em milissegundos",
    ],
    difficulty: "Difícil",
    avgTime: "2 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "tempo de reação",
    icon: Gauge,
  },
  {
    id: "torre-de-blocos",
    name: "Torre de Blocos",
    category: "Arcade",
    tagline: "Empilhe blocos com precisão e busque o encaixe perfeito.",
    description:
      "Empilhe blocos clicando no momento certo. A parte que sai da pilha é cortada. Perfeito = combo bônus.",
    howTo: [
      "Clique, toque ou pressione Espaço para soltar o bloco",
      "A parte que sai da pilha anterior é cortada fora",
      "Encaixe perfeito dá bônus de combo e mantém o tamanho",
      "O jogo acaba quando o bloco é solto completamente fora",
    ],
    difficulty: "Médio",
    avgTime: "3 min",
    mode: "Solo",
    players: "1 jogador",
    bestRecordLabel: "maior altura",
    icon: Layers,
  },
];

export const games: Game[] = raw.map((g, i) => ({
  ...g,
  accent: accents[i % accents.length],
}));

export const categories: Category[] = ["Estratégia", "Raciocínio", "Palavras", "Arcade"];

export const featuredGames = games.filter((g) => g.featured);

export const cartridgeGames = games.filter((g) =>
  ["snake-neon", "2048-evolution", "xadrez-rapido"].includes(g.id)
);

export function getGameById(id: string): Game | undefined {
  return games.find((g) => g.id === id);
}

export const playableGameIds = games.map((g) => g.id);

const defaultRecordConfig: GameRecordConfig = {
  recordMode: "max",
  recordUnit: "score",
  recordLabel: "pontos",
};

export const gameRecordConfigs: Record<string, GameRecordConfig> = {
  "jogo-da-velha-x": { recordMode: "max", recordUnit: "wins", recordLabel: "vitórias" },
  "dama-elite": { recordMode: "max", recordUnit: "wins", recordLabel: "vitórias" },
  "xadrez-rapido": { recordMode: "max", recordUnit: "puzzles", recordLabel: "puzzles resolvidos" },
  "forca-challenge": { recordMode: "max", recordUnit: "streak", recordLabel: "sequência de acertos" },
  "memoria-quest": { recordMode: "max", recordUnit: "score", recordLabel: "pontos" },
  "snake-neon": { recordMode: "max", recordUnit: "score", recordLabel: "pontos" },
  "2048-evolution": { recordMode: "max", recordUnit: "score", recordLabel: "pontos" },
  "campo-minado-cyber": { recordMode: "min", recordUnit: "seconds", recordLabel: "menor tempo" },
  "lig4-turbo": { recordMode: "max", recordUnit: "wins", recordLabel: "vitórias" },
  "batalha-naval-radar": { recordMode: "min", recordUnit: "shots", recordLabel: "tiros para vencer" },
  "quiz-battle": { recordMode: "max", recordUnit: "score", recordLabel: "pontos" },
  "caca-palavras-rush": { recordMode: "min", recordUnit: "seconds", recordLabel: "menor tempo" },
  "pontinhos-arena": { recordMode: "max", recordUnit: "wins", recordLabel: "vitórias" },
  "resta-um-journey": { recordMode: "min", recordUnit: "pieces", recordLabel: "peças restantes" },
  "labirinto-diario": { recordMode: "min", recordUnit: "seconds", recordLabel: "menor tempo" },
  "palavra-secreta-x": { recordMode: "max", recordUnit: "streak", recordLabel: "sequência diária" },
  "reflex-arena": { recordMode: "min", recordUnit: "milliseconds", recordLabel: "tempo médio" },
  "torre-de-blocos": { recordMode: "max", recordUnit: "blocks", recordLabel: "blocos" },
};

export function getRecordConfig(gameId: string): GameRecordConfig {
  return gameRecordConfigs[gameId] ?? defaultRecordConfig;
}

function formatSeconds(value: number) {
  const m = Math.floor(value / 60);
  const s = value % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function formatRecordValue(gameId: string, value: number): string {
  const config = getRecordConfig(gameId);

  if (config.recordUnit === "seconds") return formatSeconds(value);
  if (config.recordUnit === "milliseconds") return `${value.toLocaleString("pt-BR")} ms`;
  if (config.recordUnit === "shots") return `${value.toLocaleString("pt-BR")} tiro${value === 1 ? "" : "s"}`;
  if (config.recordUnit === "pieces") return `${value.toLocaleString("pt-BR")} peça${value === 1 ? "" : "s"}`;
  if (config.recordUnit === "wins") return `${value.toLocaleString("pt-BR")} vitória${value === 1 ? "" : "s"}`;
  if (config.recordUnit === "streak") return `${value.toLocaleString("pt-BR")} em sequência`;
  if (config.recordUnit === "puzzles") return `${value.toLocaleString("pt-BR")} puzzle${value === 1 ? "" : "s"}`;
  if (config.recordUnit === "blocks") return `${value.toLocaleString("pt-BR")} bloco${value === 1 ? "" : "s"}`;
  if (config.recordUnit === "moves") return `${value.toLocaleString("pt-BR")} movimento${value === 1 ? "" : "s"}`;

  return value.toLocaleString("pt-BR");
}
