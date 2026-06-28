export type WordSearchPuzzle = {
  category: string;
  words: string[];
  grid: string[][];
};

const SIZE = 12;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIRECTIONS: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
];

const WORD_BANKS = [
  {
    category: "Natureza",
    words: ["FLORESTA", "OCEANO", "VULCAO", "LAGOA", "VENTO", "PEDRA", "PLANTA", "NASCER"],
  },
  {
    category: "Comidas",
    words: ["PIPOCA", "MORANGO", "PASTEL", "QUEIJO", "TAPIOCA", "BANANA", "CACAU", "MACA"],
  },
  {
    category: "Esportes",
    words: ["FUTEBOL", "VOLEI", "TENIS", "CORRIDA", "SURFE", "GINASTICA", "BASQUETE", "NATACAO"],
  },
  {
    category: "Viagem",
    words: ["PRAIA", "HOTEL", "MAPA", "MALA", "PASSAGEM", "TRILHA", "BARCO", "AVIAO"],
  },
  {
    category: "Arcade",
    words: ["SNAKE", "PUZZLE", "RANKING", "COMBO", "BLOCO", "RECORDE", "ARENA", "MISSAO"],
  },
];

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => ""));
}

function canPlace(grid: string[][], word: string, row: number, col: number, dr: number, dc: number) {
  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  if (endRow < 0 || endRow >= SIZE || endCol < 0 || endCol >= SIZE) return false;

  for (let i = 0; i < word.length; i++) {
    const current = grid[row + dr * i][col + dc * i];
    if (current && current !== word[i]) return false;
  }

  return true;
}

function placeWord(grid: string[][], word: string) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const [dr, dc] = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    const row = Math.floor(Math.random() * SIZE);
    const col = Math.floor(Math.random() * SIZE);
    const finalWord = Math.random() > 0.35 ? word : word.split("").reverse().join("");

    if (!canPlace(grid, finalWord, row, col, dr, dc)) continue;

    for (let i = 0; i < finalWord.length; i++) {
      grid[row + dr * i][col + dc * i] = finalWord[i];
    }
    return true;
  }

  return false;
}

function fillGrid(grid: string[][]) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
  }
}

export function randomPuzzle(): WordSearchPuzzle {
  const bank = WORD_BANKS[Math.floor(Math.random() * WORD_BANKS.length)];
  const grid = emptyGrid();
  const words = [...bank.words].sort(() => Math.random() - 0.5).slice(0, 6);
  const placed = words.filter((word) => placeWord(grid, word));

  fillGrid(grid);

  return {
    category: bank.category,
    words: placed,
    grid,
  };
}
