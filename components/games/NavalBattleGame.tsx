"use client";

import { useState, useCallback } from "react";
import { Play, RotateCcw, Crosshair } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const GRID = 10;
const SHIPS = [5, 4, 3, 3, 2]; // lengths

type CellState = "empty" | "ship" | "hit" | "miss" | "sunk";
type Phase = "place" | "battle" | "over";
type Orientation = "H" | "V";

function emptyGrid(): CellState[][] {
  return Array.from({ length: GRID }, () => Array(GRID).fill("empty"));
}

function placeShipOnGrid(grid: CellState[][], r: number, c: number, len: number, ori: Orientation): CellState[][] | null {
  const next = grid.map(row => [...row]);
  for (let i = 0; i < len; i++) {
    const nr = ori === "V" ? r + i : r;
    const nc = ori === "H" ? c + i : c;
    if (nr >= GRID || nc >= GRID || next[nr][nc] !== "empty") return null;
  }
  for (let i = 0; i < len; i++) {
    const nr = ori === "V" ? r + i : r;
    const nc = ori === "H" ? c + i : c;
    next[nr][nc] = "ship";
  }
  return next;
}

function autoPlace(): CellState[][] {
  let grid = emptyGrid();
  for (const len of SHIPS) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 200) {
      attempts++;
      const ori: Orientation = Math.random() < 0.5 ? "H" : "V";
      const maxR = ori === "V" ? GRID - len : GRID - 1;
      const maxC = ori === "H" ? GRID - len : GRID - 1;
      const r = Math.floor(Math.random() * (maxR + 1));
      const c = Math.floor(Math.random() * (maxC + 1));
      const result = placeShipOnGrid(grid, r, c, len, ori);
      if (result) { grid = result; placed = true; }
    }
  }
  return grid;
}

function aiShoot(fired: Set<string>): [number, number] {
  // Hunt mode: find unhit ship cells to target adjacently; else random
  let r: number, c: number;
  let attempts = 0;
  do {
    r = Math.floor(Math.random() * GRID);
    c = Math.floor(Math.random() * GRID);
    attempts++;
  } while (fired.has(`${r},${c}`) && attempts < 200);
  return [r, c];
}

function countShipCells(grid: CellState[][]): number {
  return grid.flat().filter(c => c === "ship").length;
}

const CELL_BASE = "flex h-7 w-7 items-center justify-center rounded-sm border text-xs font-bold transition sm:h-8 sm:w-8";

export default function NavalBattleGame({
  accent, onGameOver,
}: { accent: Accent; onGameOver: (s: number, updateBest?: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>("place");
  const [playerGrid, setPlayerGrid] = useState<CellState[][]>(emptyGrid());
  const [aiGrid, setAiGrid] = useState<CellState[][]>([]);
  const [aiReal, setAiReal] = useState<CellState[][]>([]);
  const [shipIdx, setShipIdx] = useState(0);
  const [ori, setOri] = useState<Orientation>("H");
  const [preview, setPreview] = useState<[number,number][]>([]);
  const [aiFired, setAiFired] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("Posicione seu navio de tamanho 5");
  const [winner, setWinner] = useState<"player"|"ai"|null>(null);
  const [hits, setHits] = useState(0);
  const [shots, setShots] = useState(0);

  function reset() {
    setPhase("place");
    setPlayerGrid(emptyGrid());
    setAiGrid([]);
    setAiReal([]);
    setShipIdx(0);
    setOri("H");
    setPreview([]);
    setAiFired(new Set());
    setMessage("Posicione seu navio de tamanho 5");
    setWinner(null);
    setHits(0);
    setShots(0);
  }

  function hoverCell(r: number, c: number) {
    if (phase !== "place") return;
    const len = SHIPS[shipIdx];
    const cells: [number,number][] = [];
    for (let i = 0; i < len; i++) {
      const nr = ori === "V" ? r + i : r;
      const nc = ori === "H" ? c + i : c;
      if (nr < GRID && nc < GRID) cells.push([nr, nc]);
    }
    setPreview(cells);
  }

  function placeShip(r: number, c: number) {
    if (phase !== "place") return;
    const len = SHIPS[shipIdx];
    const result = placeShipOnGrid(playerGrid, r, c, len, ori);
    if (!result) { setMessage("Posição inválida!"); return; }
    setPlayerGrid(result);
    const nextIdx = shipIdx + 1;
    if (nextIdx >= SHIPS.length) {
      // All ships placed — start battle
      const ai = autoPlace();
      setAiReal(ai);
      setAiGrid(emptyGrid());
      setPhase("battle");
      setMessage("Atire no radar do inimigo!");
      setPreview([]);
    } else {
      setShipIdx(nextIdx);
      setMessage(`Posicione seu navio de tamanho ${SHIPS[nextIdx]}`);
      setPreview([]);
    }
  }

  const playerFire = useCallback((r: number, c: number) => {
    if (phase !== "battle") return;
    if (aiGrid[r][c] === "hit" || aiGrid[r][c] === "miss" || aiGrid[r][c] === "sunk") return;

    const nextAiGrid = aiGrid.map(row => [...row]);
    const isHit = aiReal[r][c] === "ship";
    nextAiGrid[r][c] = isHit ? "hit" : "miss";
    const nextShots = shots + 1;
    const nextHits = isHit ? hits + 1 : hits;
    setShots(nextShots);
    setHits(nextHits);
    setAiGrid(nextAiGrid);

    const totalAiShips = countShipCells(aiReal);
    if (nextHits >= totalAiShips) {
      setPhase("over");
      setWinner("player");
      setMessage("Você afundou toda a frota inimiga!");
      onGameOver(nextShots, true);   // win → update best shots-to-win
      return;
    }

    setMessage(isHit ? "Acertou! 🎯" : "Água...");

    // AI shoots back
    setTimeout(() => {
      const newFired = new Set(aiFired);
      let [ar, ac] = aiShoot(newFired);
      newFired.add(`${ar},${ac}`);
      setAiFired(newFired);

      const nextPlayerGrid = playerGrid.map(row => [...row]);
      const aiHit = nextPlayerGrid[ar][ac] === "ship";
      nextPlayerGrid[ar][ac] = aiHit ? "hit" : "miss";
      setPlayerGrid(nextPlayerGrid);

      const totalPlayerShips = countShipCells(playerGrid);
      const playerHitsReceived = nextPlayerGrid.flat().filter(c => c === "hit").length;
      if (playerHitsReceived >= totalPlayerShips) {
        setPhase("over");
        setWinner("ai");
        setMessage("Sua frota foi destruída!");
        onGameOver(0, false);   // loss → count the match but don't touch the best shots record
        return;
      }

      setMessage(aiHit ? "A IA acertou você! 💥" : "A IA errou. Sua vez!");
    }, 600);
  }, [phase, aiGrid, aiReal, hits, shots, aiFired, playerGrid, onGameOver]);

  const totalAiShips = aiReal.length > 0 ? countShipCells(aiReal) : 0;

  function cellColor(state: CellState, isPreview = false): string {
    if (isPreview) return "border-cyan/50 bg-cyan/20";
    if (state === "ship") return "border-white/20 bg-white/15";
    if (state === "hit") return "border-amber/50 bg-amber/20 text-amber";
    if (state === "miss") return "border-white/5 bg-white/5 text-muted";
    return "border-white/8 bg-panel";
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {phase !== "place" && (
        <p className={`rounded-full px-4 py-1.5 font-mono text-xs ${message.includes("Acertou") || message.includes("frota") ? "bg-cyan/15 text-cyan" : message.includes("IA acertou") ? "bg-amber/15 text-amber" : "bg-white/5 text-muted"}`}>
          {message}
        </p>
      )}

      {phase === "place" && (
        <div className="flex flex-col items-center gap-3">
          <p className="font-mono text-xs text-cyan">{message}</p>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Orientação:</span>
            <button onClick={() => setOri(o => o === "H" ? "V" : "H")} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs text-ink transition hover:border-white/30">
              {ori === "H" ? "↔ Horizontal" : "↕ Vertical"}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col items-start gap-6 sm:flex-row">
        {/* Player grid */}
        <div>
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
            {phase === "place" ? "Seu tabuleiro" : "Sua frota"}
          </p>
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${GRID}, 1.75rem)` }}>
            {playerGrid.map((row, r) => row.map((cell, c) => {
              const isPreviewCell = preview.some(([pr, pc]) => pr === r && pc === c);
              return (
                <button
                  key={`p-${r}-${c}`}
                  onClick={() => placeShip(r, c)}
                  onMouseEnter={() => hoverCell(r, c)}
                  className={`${CELL_BASE} ${cellColor(cell, isPreviewCell)}`}
                >
                  {cell === "hit" && "💥"}
                  {cell === "miss" && "·"}
                </button>
              );
            }))}
          </div>
        </div>

        {/* AI grid (radar) — only shown during battle */}
        {phase === "battle" || phase === "over" ? (
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
              Radar inimigo · {hits}/{totalAiShips} acertos
            </p>
            <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${GRID}, 1.75rem)` }}>
              {aiGrid.map((row, r) => row.map((cell, c) => (
                <button
                  key={`a-${r}-${c}`}
                  onClick={() => playerFire(r, c)}
                  disabled={phase === "over" || cell === "hit" || cell === "miss"}
                  className={`${CELL_BASE} ${
                    cell === "hit" ? "border-amber/50 bg-amber/20 cursor-default" :
                    cell === "miss" ? "border-white/5 bg-white/5 cursor-default" :
                    phase === "battle" ? "border-white/8 bg-panel cursor-crosshair hover:border-cyan/40 hover:bg-cyan/10" :
                    "border-white/8 bg-panel cursor-default"
                  }`}
                >
                  {cell === "hit" && "💥"}
                  {cell === "miss" && "·"}
                </button>
              )))}
            </div>
          </div>
        ) : null}
      </div>

      {phase === "over" && (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            {winner === "player" ? "Vitória! 🏆" : "Derrota!"}
          </p>
          {winner === "player" && <p className="font-mono text-sm text-muted">{shots} tiros para vencer</p>}
          <button onClick={reset} className={`flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}>
            <RotateCcw className="h-4 w-4" /> Nova batalha
          </button>
        </div>
      )}
    </div>
  );
}
