import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const games = [
  ["jogo-da-velha-x", "TicTacToeGame", "max", "wins"],
  ["dama-elite", "CheckersGame", "max", "wins"],
  ["xadrez-rapido", "ChessPuzzleGame", "max", "puzzles"],
  ["forca-challenge", "HangmanGame", "max", "streak"],
  ["memoria-quest", "MemoryGame", "max", "score"],
  ["snake-neon", "SnakeNeonGame", "max", "score"],
  ["2048-evolution", "Game2048", "max", "score"],
  ["campo-minado-cyber", "MinesweeperGame", "min", "seconds"],
  ["lig4-turbo", "Connect4Game", "max", "wins"],
  ["batalha-naval-radar", "NavalBattleGame", "min", "shots"],
  ["quiz-battle", "QuizGame", "max", "score"],
  ["caca-palavras-rush", "WordSearchGame", "min", "seconds"],
  ["pontinhos-arena", "DotsBoxesGame", "max", "wins"],
  ["resta-um-journey", "PegSolitaireGame", "min", "pieces"],
  ["labirinto-diario", "MazeGame", "min", "seconds"],
  ["palavra-secreta-x", "PalavraSecretaGame", "max", "streak"],
  ["reflex-arena", "ReflexArenaGame", "min", "milliseconds"],
  ["torre-de-blocos", "TowerGame", "max", "blocks"],
];

function read(relativePath) {
  return fs.readFileSync(path.resolve(relativePath), "utf8");
}

assert.equal(games.length, 18, "A suíte deve cobrir exatamente 18 jogos.");
assert.equal(new Set(games.map(([id]) => id)).size, 18, "IDs de jogos duplicados na suíte.");

const catalog = read("lib/games-data.ts");
const detailView = read("components/GameDetailView.tsx");
const gameSeed = read("database/seed/001_games.sql");
const securityRules = read("database/migrations/007_security_anticheat_rankings.sql");

for (const [id, component, mode, unit] of games) {
  const componentPath = `components/games/${component}.tsx`;
  assert.ok(fs.existsSync(componentPath), `${id}: componente ${componentPath} não existe.`);

  const componentSource = read(componentPath);
  assert.match(componentSource, /export default function|export default [A-Za-z]/, `${id}: componente sem export default.`);
  assert.ok(componentSource.includes("onGameOver"), `${id}: componente não expõe o contrato onGameOver.`);

  assert.ok(catalog.includes(`id: "${id}"`), `${id}: ausente do catálogo.`);
  assert.ok(
    catalog.includes(`"${id}": { recordMode: "${mode}", recordUnit: "${unit}"`),
    `${id}: metadados de recorde divergentes.`
  );
  assert.ok(
    detailView.includes(`"${id}": dynamic(() => import("./games/${component}")`),
    `${id}: carregamento dinâmico ausente.`
  );
  assert.ok(
    gameSeed.includes(`('${id}'`) && gameSeed.includes(`'${mode}', '${unit}'`),
    `${id}: seed de jogo divergente.`
  );
  assert.ok(securityRules.includes(`('${id}'`), `${id}: regra anti-cheat ausente.`);
}

console.log(JSON.stringify({
  ok: true,
  gamesValidated: games.length,
  contracts: ["catalog", "record-metadata", "dynamic-import", "component-callback", "database-seed", "security-rule"],
}, null, 2));
