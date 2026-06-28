"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Users, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const COLS = 7;
const ROWS = 6;
type Cell = "P" | "A" | null;
type Mode = "ai" | "local";
type Phase = "idle" | "playing" | "over";

function idx(col: number, row: number) {
  return row * COLS + col;
}

function lowestEmptyRow(board: Cell[], col: number): number {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[idx(col, row)] === null) return row;
  }
  return -1;
}

function checkWinner(board: Cell[]): { winner: Cell; cells: number[] | null } {
  const dirs = [
    [1, 0], [0, 1], [1, 1], [1, -1],
  ];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const start = board[idx(col, row)];
      if (!start) continue;
      for (const [dx, dy] of dirs) {
        const cells = [idx(col, row)];
        let ok = true;
        for (let step = 1; step < 4; step++) {
          const c = col + dx * step;
          const r = row + dy * step;
          if (c < 0 || c >= COLS || r < 0 || r >= ROWS || board[idx(c, r)] !== start) {
            ok = false;
            break;
          }
          cells.push(idx(c, r));
        }
        if (ok) return { winner: start, cells };
      }
    }
  }
  return { winner: null, cells: null };
}

function validCols(board: Cell[]): number[] {
  const out: number[] = [];
  for (let c = 0; c < COLS; c++) if (lowestEmptyRow(board, c) >= 0) out.push(c);
  return out;
}

function pickAiMove(board: Cell[]): number {
  const cols = validCols(board);

  for (const c of cols) {
    const row = lowestEmptyRow(board, c);
    const copy = [...board];
    copy[idx(c, row)] = "A";
    if (checkWinner(copy).winner === "A") return c;
  }
  for (const c of cols) {
    const row = lowestEmptyRow(board, c);
    const copy = [...board];
    copy[idx(c, row)] = "P";
    if (checkWinner(copy).winner === "P") return c;
  }
  const center = [3, 2, 4, 1, 5, 0, 6].filter((c) => cols.includes(c));
  return center[0] ?? cols[Math.floor(Math.random() * cols.length)];
}

type Tally = { wins: number; draws: number; losses: number };
const TALLY_KEY = "arcadex:lig4-turbo:tally";

export default function Connect4Game({
  accent,
  onGameOver,
}: {
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [mode, setMode] = useState<Mode>("ai");
  const [phase, setPhase] = useState<Phase>("idle");
  const [board, setBoard] = useState<Cell[]>(Array(COLS * ROWS).fill(null));
  const [turn, setTurn] = useState<"P" | "A">("P");
  const [result, setResult] = useState<{ winner: Cell; cells: number[] | null } | null>(null);
  const [tally, setTally] = useState<Tally>({ wins: 0, draws: 0, losses: 0 });
  const aiTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(TALLY_KEY);
      if (raw) setTally(JSON.parse(raw));
    } catch {
      // ignore
    }
    return () => {
      if (aiTimeout.current) clearTimeout(aiTimeout.current);
    };
  }, []);

  function persistTally(next: Tally) {
    setTally(next);
    try {
      window.localStorage.setItem(TALLY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function startGame() {
    setBoard(Array(COLS * ROWS).fill(null));
    setTurn("P");
    setResult(null);
    setPhase("playing");
  }

  function finish(board: Cell[]) {
    const res = checkWinner(board);
    const draw = !res.winner && validCols(board).length === 0;
    setResult(res);
    setPhase("over");

    if (res.winner === "P") {
      persistTally({ ...tally, wins: tally.wins + 1 });
      onGameOver(1);
    } else if (res.winner === "A") {
      persistTally({ ...tally, losses: tally.losses + 1 });
      onGameOver(0);
    } else if (draw) {
      persistTally({ ...tally, draws: tally.draws + 1 });
      onGameOver(0);
    }
  }

  function drop(col: number, who: "P" | "A", board: Cell[]): Cell[] | null {
    const row = lowestEmptyRow(board, col);
    if (row < 0) return null;
    const next = [...board];
    next[idx(col, row)] = who;
    return next;
  }

  function playCol(col: number) {
    if (phase !== "playing") return;
    if (mode === "ai" && turn !== "P") return;

    const next = drop(col, turn, board);
    if (!next) return;
    setBoard(next);

    const res = checkWinner(next);
    const draw = !res.winner && validCols(next).length === 0;
    if (res.winner || draw) return finish(next);

    const nextTurn = turn === "P" ? "A" : "P";
    setTurn(nextTurn);

    if (mode === "ai" && nextTurn === "A") {
      aiTimeout.current = setTimeout(() => {
        const aiCol = pickAiMove(next);
        const afterAi = drop(aiCol, "A", next);
        if (!afterAi) return;
        setBoard(afterAi);

        const aiRes = checkWinner(afterAi);
        const aiDraw = !aiRes.winner && validCols(afterAi).length === 0;
        if (aiRes.winner || aiDraw) return finish(afterAi);
        setTurn("P");
      }, 550);
    }
  }

  const turnLabel =
    phase !== "playing"
      ? ""
      : mode === "ai"
      ? turn === "P" ? "Sua vez" : "A IA está pensando..."
      : turn === "P" ? "Vez do Jogador 1" : "Vez do Jogador 2";

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between font-mono text-xs text-muted">
        <span>
          <span className="text-cyan">{tally.wins}V</span> · <span className="text-muted">{tally.draws}E</span> ·{" "}
          <span className="text-amber">{tally.losses}D</span>
        </span>
        <span className="text-ink">{turnLabel}</span>
      </div>

      <div className="relative w-full max-w-[380px]">
        <div
          className="grid gap-1.5 rounded-xl border border-white/10 bg-void p-2"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: COLS }).map((_, col) => (
            <button
              key={col}
              onClick={() => playCol(col)}
              disabled={phase !== "playing"}
              className="flex flex-col gap-1.5 rounded-lg p-0.5 transition hover:bg-white/5 disabled:hover:bg-transparent"
            >
              {Array.from({ length: ROWS }).map((__, row) => {
                const cell = board[idx(col, row)];
                const isWinning = result?.cells?.includes(idx(col, row));
                return (
                  <span
                    key={row}
                    className={`flex aspect-square items-center justify-center rounded-full border ${
                      isWinning ? "border-cyan/60" : "border-white/5"
                    } bg-panel`}
                  >
                    {cell && (
                      <motion.span
                        initial={{ y: -16, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        className={`h-[80%] w-[80%] rounded-full ${
                          cell === "P" ? "bg-violet shadow-glow-violet" : "bg-cyan shadow-glow-cyan"
                        }`}
                      />
                    )}
                  </span>
                );
              })}
            </button>
          ))}
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 backdrop-blur-sm">
            <div className="flex gap-2">
              <button
                onClick={() => setMode("ai")}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                  mode === "ai" ? "border-violet bg-violet/15 text-ink" : "border-white/15 text-muted"
                }`}
              >
                <Bot className="h-3.5 w-3.5" /> Vs. IA
              </button>
              <button
                onClick={() => setMode("local")}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                  mode === "local" ? "border-violet bg-violet/15 text-ink" : "border-white/15 text-muted"
                }`}
              >
                <Users className="h-3.5 w-3.5" /> 1x1 local
              </button>
            </div>
            <button
              onClick={startGame}
              className={`rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              Iniciar partida
            </button>
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            <p className="font-display text-xl font-semibold text-ink">
              {result?.winner === "P"
                ? mode === "ai" ? "Você venceu!" : "Jogador 1 venceu!"
                : result?.winner === "A"
                ? mode === "ai" ? "A IA venceu" : "Jogador 2 venceu!"
                : "Empate!"}
            </p>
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
    </div>
  );
}
