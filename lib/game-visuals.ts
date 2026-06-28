import type { Accent } from "@/lib/games-data";

export type GameMotif =
  | "grid"
  | "checkers"
  | "chess"
  | "word"
  | "memory"
  | "snake"
  | "blocks"
  | "mines"
  | "connect"
  | "radar"
  | "quiz"
  | "dots"
  | "maze"
  | "secret"
  | "reflex"
  | "tower";

export type GameVisual = {
  short: string;
  motif: GameMotif;
  primary: string;
  secondary: string;
  highlight: string;
  field: string;
  texture: string;
};

const byAccent: Record<Accent, Pick<GameVisual, "primary" | "secondary" | "highlight" | "field">> = {
  violet: {
    primary: "#B14EFF",
    secondary: "#29E6E0",
    highlight: "#FFB400",
    field: "#1A1028",
  },
  cyan: {
    primary: "#29E6E0",
    secondary: "#B14EFF",
    highlight: "#FFB400",
    field: "#071F24",
  },
  amber: {
    primary: "#FFB400",
    secondary: "#29E6E0",
    highlight: "#B14EFF",
    field: "#241706",
  },
};

const motifs: Record<string, Pick<GameVisual, "short" | "motif" | "texture">> = {
  "jogo-da-velha-x": { short: "X/O", motif: "grid", texture: "cross-grid" },
  "dama-elite": { short: "Dama", motif: "checkers", texture: "royal-board" },
  "xadrez-rapido": { short: "Mate", motif: "chess", texture: "tactical-board" },
  "forca-challenge": { short: "Forca", motif: "word", texture: "letter-rail" },
  "memoria-quest": { short: "Memo", motif: "memory", texture: "card-stack" },
  "snake-neon": { short: "Snake", motif: "snake", texture: "neon-trail" },
  "2048-evolution": { short: "2048", motif: "blocks", texture: "number-tiles" },
  "campo-minado-cyber": { short: "Mines", motif: "mines", texture: "danger-grid" },
  "lig4-turbo": { short: "Lig4", motif: "connect", texture: "drop-field" },
  "batalha-naval-radar": { short: "Radar", motif: "radar", texture: "sonar-map" },
  "quiz-battle": { short: "Quiz", motif: "quiz", texture: "answer-stack" },
  "caca-palavras-rush": { short: "Busca", motif: "word", texture: "word-rush" },
  "pontinhos-arena": { short: "Dots", motif: "dots", texture: "line-arena" },
  "resta-um-journey": { short: "Resta", motif: "dots", texture: "solo-map" },
  "labirinto-diario": { short: "Maze", motif: "maze", texture: "daily-route" },
  "palavra-secreta-x": { short: "WordX", motif: "secret", texture: "guess-strip" },
  "reflex-arena": { short: "Reflex", motif: "reflex", texture: "reaction-pad" },
  "torre-de-blocos": { short: "Tower", motif: "tower", texture: "stack-rise" },
};

export function getGameVisual(gameId: string, accent: Accent): GameVisual {
  return {
    ...byAccent[accent],
    ...(motifs[gameId] ?? { short: "AX", motif: "grid", texture: "arcade-field" }),
  };
}
