"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Users, RotateCcw, X as XIcon, Circle } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

type Cell = "X" | "O" | null;
type Mode = "ai" | "local";
type Difficulty = "easy" | "medium" | "hard";
type Phase = "idle" | "playing" | "over";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winnerOf(board: Cell[]): { winner: Cell; line: number[] | null } {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

function emptyCells(board: Cell[]) {
  return board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
}

function pickMediumMove(board: Cell[]): number {
  const empty = emptyCells(board);

  for (const i of empty) {
    const copy = [...board];
    copy[i] = "O";
    if (winnerOf(copy).winner === "O") return i;
  }
  for (const i of empty) {
    const copy = [...board];
    copy[i] = "X";
    if (winnerOf(copy).winner === "X") return i;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

function minimax(board: Cell[], isAiTurn: boolean): number {
  const result = winnerOf(board).winner;
  if (result === "O") return 10;
  if (result === "X") return -10;
  const empty = emptyCells(board);
  if (empty.length === 0) return 0;

  if (isAiTurn) {
    return Math.max(...empty.map((i) => {
      const copy = [...board];
      copy[i] = "O";
      return minimax(copy, false);
    }));
  }

  return Math.min(...empty.map((i) => {
    const copy = [...board];
    copy[i] = "X";
    return minimax(copy, true);
  }));
}

function pickHardMove(board: Cell[]): number {
  const empty = emptyCells(board);
  let bestScore = -Infinity;
  let bestMove = empty[0];

  for (const i of empty) {
    const copy = [...board];
    copy[i] = "O";
    const score = minimax(copy, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }

  return bestMove;
}

function pickAiMove(board: Cell[], difficulty: Difficulty): number {
  const empty = emptyCells(board);
  if (difficulty === "easy") {
    if (Math.random() < 0.72) return empty[Math.floor(Math.random() * empty.length)];
    return pickMediumMove(board);
  }
  if (difficulty === "hard") return pickHardMove(board);
  return pickMediumMove(board);
}

type Tally = { wins: number; draws: number; losses: number };
const TALLY_KEY = "arcadex:jogo-da-velha-x:tally";

export default function TicTacToeGame({
  accent,
  onGameOver,
}: {
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [mode, setMode] = useState<Mode>("ai");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [phase, setPhase] = useState<Phase>("idle");
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [result, setResult] = useState<{ winner: Cell; line: number[] | null } | null>(null);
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
    setBoard(Array(9).fill(null));
    setTurn("X");
    setResult(null);
    setPhase("playing");
  }

  function finish(board: Cell[]) {
    const res = winnerOf(board);
    const draw = !res.winner && board.every((c) => c !== null);
    setResult(res);
    setPhase("over");

    if (res.winner === "X") {
      persistTally({ ...tally, wins: tally.wins + 1 });
      onGameOver(1);
    } else if (res.winner === "O") {
      persistTally({ ...tally, losses: tally.losses + 1 });
      onGameOver(0);
    } else if (draw) {
      persistTally({ ...tally, draws: tally.draws + 1 });
      onGameOver(0);
    }
  }

  function playCell(i: number) {
    if (phase !== "playing" || board[i] !== null) return;
    if (mode === "ai" && turn !== "X") return;

    const next = [...board];
    next[i] = turn;
    setBoard(next);

    const res = winnerOf(next);
    const draw = !res.winner && next.every((c) => c !== null);
    if (res.winner || draw) return finish(next);

    const nextTurn = turn === "X" ? "O" : "X";
    setTurn(nextTurn);

    if (mode === "ai" && nextTurn === "O") {
      aiTimeout.current = setTimeout(() => {
        const aiMove = pickAiMove(next, difficulty);
        const afterAi = [...next];
        afterAi[aiMove] = "O";
        setBoard(afterAi);

        const aiRes = winnerOf(afterAi);
        const aiDraw = !aiRes.winner && afterAi.every((c) => c !== null);
        if (aiRes.winner || aiDraw) return finish(afterAi);
        setTurn("X");
      }, difficulty === "easy" ? 260 : 420);
    }
  }

  const turnLabel =
    phase !== "playing"
      ? ""
      : mode === "ai"
      ? turn === "X" ? "Sua vez" : "A IA está pensando..."
      : turn === "X" ? "Vez do Jogador 1 (X)" : "Vez do Jogador 2 (O)";

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between font-mono text-xs text-muted">
        <span>
          <span className="text-cyan">{tally.wins}V</span> · <span className="text-muted">{tally.draws}E</span> ·{" "}
          <span className="text-amber">{tally.losses}D</span>
        </span>
        <span className="text-ink">{turnLabel}</span>
      </div>

      <div className="relative w-full max-w-[440px] lg:max-w-[540px]">
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-void p-2">
          {board.map((cell, i) => {
            const isWinning = result?.line?.includes(i);
            return (
              <button
                type="button"
                key={i}
                onClick={() => playCell(i)}
                disabled={phase !== "playing" || cell !== null}
                className={`flex aspect-square items-center justify-center rounded-lg border text-3xl font-bold transition sm:text-4xl ${
                  isWinning ? "border-cyan/60 bg-cyan/10" : "border-white/8 bg-panel"
                } ${cell === null && phase === "playing" ? "hover:border-white/20" : ""}`}
              >
                {cell === "X" && <XIcon className="h-9 w-9 text-violet" strokeWidth={3} />}
                {cell === "O" && <Circle className="h-8 w-8 text-cyan" strokeWidth={3} />}
              </button>
            );
          })}
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 p-4 backdrop-blur-sm">
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setMode("ai")}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                  mode === "ai" ? "border-violet bg-violet/15 text-ink" : "border-white/15 text-muted"
                }`}
              >
                <Bot className="h-3.5 w-3.5" /> Vs. IA
              </button>
              <button
                type="button"
                onClick={() => setMode("local")}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                  mode === "local" ? "border-violet bg-violet/15 text-ink" : "border-white/15 text-muted"
                }`}
              >
                <Users className="h-3.5 w-3.5" /> 1x1 local
              </button>
            </div>
            {mode === "ai" && (
              <div className="flex flex-wrap justify-center gap-2">
                {([
                  ["easy", "Fácil"],
                  ["medium", "Médio"],
                  ["hard", "Difícil"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDifficulty(value)}
                    className={`rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                      difficulty === value ? "border-cyan bg-cyan/15 text-ink" : "border-white/15 text-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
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
              {result?.winner === "X"
                ? mode === "ai" ? "Você venceu!" : "Jogador 1 venceu!"
                : result?.winner === "O"
                ? mode === "ai" ? "A IA venceu" : "Jogador 2 venceu!"
                : "Empate!"}
            </p>
            <button
              type="button"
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
