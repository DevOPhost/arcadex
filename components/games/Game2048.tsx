"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const SIZE = 4;
type Phase = "idle" | "playing" | "gameover";

function emptyBoard(): number[] {
  return Array(SIZE * SIZE).fill(0);
}

function emptyCells(board: number[]): number[] {
  return board.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
}

function spawnTile(board: number[]): number[] {
  const empties = emptyCells(board);
  if (empties.length === 0) return board;
  const idx = empties[Math.floor(Math.random() * empties.length)];
  const next = [...board];
  next[idx] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const filtered = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const value = filtered[i] * 2;
      merged.push(value);
      gained += value;
      i++;
    } else {
      merged.push(filtered[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { row: merged, gained };
}

function getRow(board: number[], r: number): number[] {
  return board.slice(r * SIZE, r * SIZE + SIZE);
}
function getCol(board: number[], c: number): number[] {
  return [board[c], board[c + SIZE], board[c + 2 * SIZE], board[c + 3 * SIZE]];
}
function setRow(board: number[], r: number, row: number[]) {
  for (let i = 0; i < SIZE; i++) board[r * SIZE + i] = row[i];
}
function setCol(board: number[], c: number, col: number[]) {
  for (let i = 0; i < SIZE; i++) board[c + i * SIZE] = col[i];
}

function move(board: number[], dir: "left" | "right" | "up" | "down") {
  const next = [...board];
  let gained = 0;
  let moved = false;

  if (dir === "left" || dir === "right") {
    for (let r = 0; r < SIZE; r++) {
      let row = getRow(board, r);
      if (dir === "right") row = [...row].reverse();
      const res = slideRowLeft(row);
      gained += res.gained;
      const finalRow = dir === "right" ? [...res.row].reverse() : res.row;
      if (finalRow.some((v, i) => v !== getRow(board, r)[i])) moved = true;
      setRow(next, r, finalRow);
    }
  } else {
    for (let c = 0; c < SIZE; c++) {
      let col = getCol(board, c);
      if (dir === "down") col = [...col].reverse();
      const res = slideRowLeft(col);
      gained += res.gained;
      const finalCol = dir === "down" ? [...res.row].reverse() : res.row;
      if (finalCol.some((v, i) => v !== getCol(board, c)[i])) moved = true;
      setCol(next, c, finalCol);
    }
  }

  return { board: next, gained, moved };
}

function canMove(board: number[]): boolean {
  if (emptyCells(board).length > 0) return true;
  for (let r = 0; r < SIZE; r++) {
    const row = getRow(board, r);
    for (let i = 0; i < SIZE - 1; i++) if (row[i] === row[i + 1]) return true;
  }
  for (let c = 0; c < SIZE; c++) {
    const col = getCol(board, c);
    for (let i = 0; i < SIZE - 1; i++) if (col[i] === col[i + 1]) return true;
  }
  return false;
}

const TILE_STYLE: Record<number, string> = {
  0: "bg-white/4",
  2: "bg-white/10 text-ink",
  4: "bg-white/15 text-ink",
  8: "bg-cyan/20 text-ink",
  16: "bg-cyan/30 text-ink",
  32: "bg-cyan/45 text-void",
  64: "bg-cyan/60 text-void",
  128: "bg-violet/40 text-ink",
  256: "bg-violet/55 text-ink",
  512: "bg-violet/70 text-void",
  1024: "bg-amber/60 text-void",
  2048: "bg-amber/85 text-void",
};

export default function Game2048({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [board, setBoard] = useState<number[]>(emptyBoard());
  const [score, setScore] = useState(0);
  const [reached2048, setReached2048] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const boardRef = useRef<number[]>(emptyBoard());
  const scoreRef = useRef(0);
  const reached2048Ref = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  function startGame() {
    let b = spawnTile(emptyBoard());
    b = spawnTile(b);
    boardRef.current = b;
    scoreRef.current = 0;
    reached2048Ref.current = false;
    setBoard(b);
    setScore(0);
    setReached2048(false);
    setPhase("playing");
  }

  function handleMove(dir: "left" | "right" | "up" | "down") {
    if (phaseRef.current !== "playing") return;
    const res = move(boardRef.current, dir);
    if (!res.moved) return;

    const withSpawn = spawnTile(res.board);
    boardRef.current = withSpawn;
    scoreRef.current += res.gained;
    setBoard(withSpawn);
    setScore(scoreRef.current);

    if (!reached2048Ref.current && withSpawn.includes(2048)) {
      reached2048Ref.current = true;
      setReached2048(true);
    }
    if (!canMove(withSpawn)) {
      setPhase("gameover");
      onGameOver(scoreRef.current);
    }
  }

  useEffect(() => {
    const map: Record<string, "left" | "right" | "up" | "down"> = {
      ArrowLeft: "left", a: "left",
      ArrowRight: "right", d: "right",
      ArrowUp: "up", w: "up",
      ArrowDown: "down", s: "down",
    };
    function onKey(e: KeyboardEvent) {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (map[key]) {
        e.preventDefault();
        handleMove(map[key]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
      if (Math.abs(dx) > Math.abs(dy)) handleMove(dx > 0 ? "right" : "left");
      else handleMove(dy > 0 ? "down" : "up");
    }
    touchStart.current = null;
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between">
        <div className="font-mono text-sm text-muted">
          Pontos <span className="text-lg font-bold text-ink">{score}</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-sm text-muted">
          <Trophy className="h-3.5 w-3.5 text-amber" />
          Recorde <span className="text-ink">{Math.max(bestScore, score)}</span>
        </div>
      </div>

      <div
        className="relative w-full max-w-[420px] touch-none lg:max-w-[500px]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid grid-cols-4 gap-2 rounded-xl border border-white/10 bg-void p-2">
          {board.map((v, i) => (
            <div
              key={i}
              className={`flex aspect-square items-center justify-center rounded-lg font-mono font-bold transition-colors ${
                TILE_STYLE[v] ?? "bg-amber text-void"
              } ${v >= 1000 ? "text-base" : v >= 100 ? "text-lg" : "text-xl"}`}
            >
              {v !== 0 && v}
            </div>
          ))}
        </div>

        {reached2048 && phase === "playing" && (
          <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
            2048 alcançado!
          </div>
        )}

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/85 backdrop-blur-sm">
            <button
              onClick={startGame}
              className={`flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              <Play className="h-4 w-4" strokeWidth={2.5} />
              Iniciar partida
            </button>
            <p className="px-6 text-center font-mono text-[10px] uppercase tracking-wider text-muted">
              Setas, WASD ou arraste o dedo na tela
            </p>
          </div>
        )}

        {phase === "gameover" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {score > bestScore && (
              <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="font-display text-2xl font-semibold text-ink">Sem mais jogadas</p>
            <p className="font-mono text-sm text-muted">{score} pontos</p>
            <button
              onClick={startGame}
              className="mt-2 flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <RotateCcw className="h-4 w-4" />
              Jogar novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
