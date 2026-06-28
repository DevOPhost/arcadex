"use client";

import { useState } from "react";
import { RotateCcw, ChevronRight, Trophy } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

// Simple puzzle representation: FEN-lite + solution moves
type Puzzle = {
  title: string;
  description: string;
  board: string[][]; // 8x8, "" = empty
  playerColor: "white" | "black";
  solution: [string, string][]; // [[from, to], ...]  e.g. [["e1", "e8"]]
  hint: string;
};

const FILES = "abcdefgh";

function toRC(sq: string): [number, number] {
  const c = FILES.indexOf(sq[0]);
  const r = 8 - parseInt(sq[1]);
  return [r, c];
}

const PUZZLES: Puzzle[] = [
  {
    title: "Mate em 1 — A Torre Decisiva",
    description: "Brancas jogam. Uma jogada de torre dá xeque-mate.",
    playerColor: "white",
    board: [
      ["♜","","","","♚","","","♜"],
      ["♟","♟","♟","","","","♟","♟"],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["♙","♙","♙","","","","♙","♙"],
      ["♖","","","","♔","","","♖"],
    ],
    solution: [["h1","h8"]],
    hint: "A torre vai para a 8ª fileira.",
  },
  {
    title: "Mate em 1 — Dama Invencível",
    description: "Brancas jogam. A dama encerra a partida em um lance.",
    playerColor: "white",
    board: [
      ["","","","","♚","","",""],
      ["","","","","♟","♟","♟",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","♙","","♙","♙",""],
      ["","","","","♔","","","♕"],
    ],
    solution: [["h1","h8"]],
    hint: "A dama vai até a coluna h na 8ª fileira.",
  },
  {
    title: "Mate em 1 — Cavalo Certeiro",
    description: "Brancas jogam. O cavalo dá xeque-mate.",
    playerColor: "white",
    board: [
      ["","","","","♚","","",""],
      ["","","","","♟","♟","","♜"],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","♘","",""],
      ["","","","","","","",""],
      ["","","","","♔","","",""],
    ],
    solution: [["f3","g5"]],
    hint: "O cavalo em f3 salta para g5.",
  },
  {
    title: "Mate em 1 — Bispo em Diagonal",
    description: "Brancas jogam. O bispo na diagonal decide.",
    playerColor: "white",
    board: [
      ["","","","","♚","","",""],
      ["","","","","","♟","♟",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","♔","","♗",""],
    ],
    solution: [["g1","c5"]],
    hint: "O bispo vai para c5 na diagonal.",
  },
  {
    title: "Mate em 1 — Torre e Rei",
    description: "Brancas jogam. O rei inimigo está encurralado.",
    playerColor: "white",
    board: [
      ["♚","","","","","","",""],
      ["♟","♟","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["♔","♖","","","","","",""],
    ],
    solution: [["b1","b8"]],
    hint: "A torre vai para b8.",
  },
];

const PIECE_STYLE: Record<string, string> = {
  "♔": "text-amber", "♕": "text-amber", "♖": "text-amber", "♗": "text-amber", "♘": "text-amber", "♙": "text-amber",
  "♚": "text-ink/80", "♛": "text-ink/80", "♜": "text-ink/80", "♝": "text-ink/80", "♞": "text-ink/80", "♟": "text-ink/80",
};

type Status = "idle" | "selected" | "correct" | "wrong";

export default function ChessPuzzleGame({
  bestScore, accent, onGameOver,
}: { bestScore: number; accent: Accent; onGameOver: (s: number) => void }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [phase, setPhase] = useState<"menu" | "playing" | "over">("menu");
  const [board, setBoard] = useState<string[][]>([]);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const [message, setMessage] = useState("");

  function startPuzzle(idx: number) {
    const p = PUZZLES[idx];
    setBoard(p.board.map(row => [...row]));
    setSelected(null);
    setStatus("idle");
    setMessage(p.hint);
    setPuzzleIdx(idx);
    setPhase("playing");
  }

  function clickCell(r: number, c: number) {
    if (phase !== "playing" || status === "correct") return;
    const puzzle = PUZZLES[puzzleIdx];

    if (selected) {
      const [sr, sc] = selected;
      const fromSq = FILES[sc] + (8 - sr);
      const toSq = FILES[c] + (8 - r);
      const move: [string, string] = [fromSq, toSq];
      const isCorrect = puzzle.solution.some(([f, t]) => f === fromSq && t === toSq);

      if (isCorrect) {
        const next = board.map(row => [...row]);
        next[r][c] = next[sr][sc];
        next[sr][sc] = "";
        setBoard(next);
        setSelected(null);
        setStatus("correct");
        setMessage("Xeque-mate! 🏆 Correto!");
        const nextSolved = new Set(solved).add(puzzleIdx);
        setSolved(nextSolved);
        onGameOver(nextSolved.size);

        if (nextSolved.size === PUZZLES.length) {
          setTimeout(() => setPhase("over"), 1200);
        }
      } else {
        setStatus("wrong");
        setMessage("Tente outra jogada.");
        setTimeout(() => { setStatus("idle"); setSelected(null); }, 800);
      }
      return;
    }

    const piece = board[r][c];
    if (piece && (puzzle.playerColor === "white" ? "♔♕♖♗♘♙".includes(piece) : "♚♛♜♝♞♟".includes(piece))) {
      setSelected([r, c]);
      setStatus("selected");
    }
  }

  const score = solved.size;

  return (
    <div className="flex flex-col items-center gap-4">
      {phase === "menu" && (
        <div className="flex w-full max-w-xl flex-col gap-3">
          <div className="flex items-center justify-between font-mono text-xs text-muted">
            <span>Puzzles resolvidos <span className="font-bold text-ink">{score}/{PUZZLES.length}</span></span>
            {bestScore > 0 && <span className="flex items-center gap-1"><Trophy className="h-3 w-3 text-amber" />{bestScore}</span>}
          </div>
          {PUZZLES.map((p, i) => (
            <button
              key={i}
              onClick={() => startPuzzle(i)}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                solved.has(i)
                  ? "border-cyan/30 bg-cyan/5"
                  : "border-white/8 bg-panel hover:border-white/20"
              }`}
            >
              <div>
                <p className="font-body text-sm font-medium text-ink">{p.title}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">{p.description.split("—")[0].trim()}</p>
              </div>
              {solved.has(i)
                ? <span className="font-mono text-[10px] text-cyan">✓ Resolvido</span>
                : <ChevronRight className="h-4 w-4 text-muted" />}
            </button>
          ))}
        </div>
      )}

      {phase === "playing" && (
        <div className="flex flex-col items-center gap-3">
          <div className="flex w-full max-w-[480px] items-center justify-between">
            <button onClick={() => setPhase("menu")} className="font-body text-xs text-muted transition hover:text-ink">← Puzzles</button>
            <p className={`font-mono text-xs ${status === "correct" ? "text-cyan" : status === "wrong" ? "text-amber" : "text-muted"}`}>
              {message}
            </p>
          </div>

          <div className="grid w-full max-w-[480px] overflow-hidden rounded-xl border border-white/10" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}>
            {board.map((row, r) => row.map((piece, c) => {
              const isLight = (r + c) % 2 === 0;
              const isSel = selected?.[0] === r && selected?.[1] === c;
              return (
                <button
                  key={`${r}${c}`}
                  onClick={() => clickCell(r, c)}
                  className={`flex aspect-square items-center justify-center text-xl transition sm:text-2xl ${
                    isSel
                      ? "bg-violet/40"
                      : isLight ? "bg-void" : "bg-white/8 hover:bg-white/12"
                  }`}
                >
                  <span className={piece ? PIECE_STYLE[piece] ?? "text-ink" : ""}>{piece}</span>
                </button>
              );
            }))}
          </div>

          {status === "correct" && score < PUZZLES.length && (
            <button
              onClick={() => startPuzzle((puzzleIdx + 1) % PUZZLES.length)}
              className={`flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              Próximo puzzle <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {phase === "over" && (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <Trophy className="h-10 w-10 text-amber" />
          <p className="font-display text-2xl font-semibold text-ink">Todos os puzzles resolvidos!</p>
          <p className="font-mono text-sm text-muted">{PUZZLES.length}/{PUZZLES.length} · recorde {score}</p>
          <button onClick={() => { setSolved(new Set()); setPhase("menu"); }} className="flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90">
            <RotateCcw className="h-4 w-4" /> Reiniciar puzzles
          </button>
        </div>
      )}
    </div>
  );
}
