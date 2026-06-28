"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Flag, Bomb, Timer } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const COLS = 9;
const ROWS = 9;
const MINES = 12;

type Cell = { isMine: boolean; adjacent: number; revealed: boolean; flagged: boolean };
type Phase = "idle" | "playing" | "won" | "lost";

const NUMBER_COLOR: Record<number, string> = {
  1: "text-cyan", 2: "text-violet", 3: "text-amber", 4: "text-cyan",
  5: "text-amber", 6: "text-violet", 7: "text-ink", 8: "text-muted",
};

function emptyGrid(): Cell[] {
  return Array.from({ length: COLS * ROWS }, () => ({
    isMine: false,
    adjacent: 0,
    revealed: false,
    flagged: false,
  }));
}

function neighborsOf(i: number): number[] {
  const x = i % COLS;
  const y = Math.floor(i / COLS);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) out.push(ny * COLS + nx);
    }
  }
  return out;
}

function generateGrid(safeIndex: number): Cell[] {
  const grid = emptyGrid();
  const forbidden = new Set([safeIndex, ...neighborsOf(safeIndex)]);
  const candidates = grid.map((_, i) => i).filter((i) => !forbidden.has(i));

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  candidates.slice(0, MINES).forEach((i) => (grid[i].isMine = true));

  grid.forEach((cell, i) => {
    if (cell.isMine) return;
    cell.adjacent = neighborsOf(i).filter((n) => grid[n].isMine).length;
  });

  return grid;
}

function floodReveal(grid: Cell[], start: number): Cell[] {
  const next = grid.map((c) => ({ ...c }));
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    if (next[i].revealed || next[i].flagged) continue;
    next[i].revealed = true;
    if (next[i].adjacent === 0 && !next[i].isMine) {
      neighborsOf(i).forEach((n) => {
        if (!next[n].revealed) stack.push(n);
      });
    }
  }
  return next;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function MinesweeperGame({
  bestTime,
  accent,
  onGameOver,
}: {
  bestTime: number;
  accent: Accent;
  onGameOver: (score: number, updateBest?: boolean) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [grid, setGrid] = useState<Cell[]>(emptyGrid());
  const [elapsed, setElapsed] = useState(0);
  const [flagMode, setFlagMode] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  function startGame() {
    clearInterval(intervalRef.current);
    setGrid(emptyGrid());
    setElapsed(0);
    setFlagMode(false);
    setPhase("idle");
  }

  function endGame(next: Phase, finalGrid: Cell[], time: number) {
    clearInterval(intervalRef.current);
    setPhase(next);
    if (next === "won") {
      const revealedFull = finalGrid.map((c) => (c.isMine ? { ...c, revealed: true, flagged: true } : c));
      setGrid(revealedFull);
      onGameOver(time, true);
    } else {
      setGrid(finalGrid.map((c) => (c.isMine ? { ...c, revealed: true } : c)));
      onGameOver(time, false);
    }
  }

  function checkWin(g: Cell[]) {
    return g.every((c) => c.isMine || c.revealed);
  }

  function handleReveal(i: number) {
    if (phase === "won" || phase === "lost") return;
    if (grid[i].flagged) return;

    if (flagMode) return handleFlag(i);

    if (phase === "idle") {
      const fresh = generateGrid(i);
      const revealed = floodReveal(fresh, i);
      setGrid(revealed);
      setPhase("playing");
      setElapsed(0);
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
      if (checkWin(revealed)) endGame("won", revealed, 0);
      return;
    }

    if (grid[i].revealed) return;

    if (grid[i].isMine) {
      const lostGrid = grid.map((c) => ({ ...c }));
      lostGrid[i].revealed = true;
      return endGame("lost", lostGrid, elapsed);
    }

    const revealed = floodReveal(grid, i);
    setGrid(revealed);
    if (checkWin(revealed)) endGame("won", revealed, elapsed);
  }

  function handleFlag(i: number) {
    if (phase !== "playing" && phase !== "idle") return;
    if (grid[i].revealed) return;
    setGrid((g) => g.map((c, idx) => (idx === i ? { ...c, flagged: !c.flagged } : c)));
  }

  function onContextMenu(e: React.MouseEvent, i: number) {
    e.preventDefault();
    handleFlag(i);
  }

  const flagCount = grid.filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between font-mono text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <Timer className="h-3.5 w-3.5" /> {formatTime(elapsed)}
        </span>
        <span className="flex items-center gap-1.5">
          <Flag className="h-3.5 w-3.5" /> {flagCount}/{MINES}
        </span>
        <span>
          Recorde <span className="text-ink">{bestTime > 0 ? formatTime(bestTime) : "—"}</span>
        </span>
      </div>

      <div className="relative w-full max-w-[420px] lg:max-w-[500px]">
        <div
          className="grid gap-[3px] rounded-xl border border-white/10 bg-void p-2"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {grid.map((cell, i) => (
            <button
              key={i}
              onClick={() => handleReveal(i)}
              onContextMenu={(e) => onContextMenu(e, i)}
              className={`flex aspect-square items-center justify-center rounded-[4px] text-xs font-bold transition ${
                cell.revealed
                  ? cell.isMine
                    ? "bg-amber/30"
                    : "bg-white/5"
                  : "bg-panel hover:bg-white/10"
              }`}
            >
              {cell.revealed ? (
                cell.isMine ? (
                  <Bomb className="h-3.5 w-3.5 text-amber" />
                ) : cell.adjacent > 0 ? (
                  <span className={NUMBER_COLOR[cell.adjacent]}>{cell.adjacent}</span>
                ) : null
              ) : cell.flagged ? (
                <Flag className="h-3.5 w-3.5 text-cyan" />
              ) : null}
            </button>
          ))}
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 backdrop-blur-sm">
            <Bomb className="h-8 w-8 text-amber" />
            <p className="px-6 text-center font-mono text-[10px] uppercase tracking-wider text-muted">
              Toque numa célula para começar
              <br />
              Segure ou use o botão de bandeira para marcar
            </p>
          </div>
        )}

        {(phase === "won" || phase === "lost") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {phase === "won" && elapsed < bestTime && bestTime > 0 && (
              <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="font-display text-xl font-semibold text-ink">
              {phase === "won" ? "Campo desarmado!" : "Você pisou numa mina"}
            </p>
            {phase === "won" && <p className="font-mono text-sm text-muted">{formatTime(elapsed)}</p>}
            <button
              onClick={startGame}
              className="flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <RotateCcw className="h-4 w-4" />
              Jogar novamente
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        {phase === "playing" && (
          <button
            onClick={() => setFlagMode((f) => !f)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 font-body text-xs font-medium transition ${
              flagMode ? "border-cyan bg-cyan/15 text-cyan" : "border-white/15 text-muted"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            {flagMode ? "Modo bandeira ativo" : "Ativar modo bandeira"}
          </button>
        )}
      </div>
    </div>
  );
}
