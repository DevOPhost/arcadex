"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

type Piece = { player: 0 | 1; king: boolean } | null;
type Board = Piece[][];
type Move = { fr: number; fc: number; tr: number; tc: number; cr?: number; cc?: number };
type Phase = "idle" | "playing" | "over";

const TALLY_KEY = "arcadex:dama-elite:tally";

function emptyBoard(): Board {
  const b: Board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = { player: 1, king: false };
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = { player: 0, king: false };
  }
  return b;
}

function clone(b: Board): Board {
  return b.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function pieceMoves(b: Board, r: number, c: number): Move[] {
  const piece = b[r][c];
  if (!piece) return [];

  const captures: Move[] = [];
  const simple: Move[] = [];
  const dirs = piece.king
    ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.player === 0
    ? [[-1, -1], [-1, 1]]
    : [[1, -1], [1, 1]];

  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    const jr = r + dr * 2;
    const jc = c + dc * 2;

    if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;

    const neighbor = b[nr][nc];
    if (!neighbor) {
      simple.push({ fr: r, fc: c, tr: nr, tc: nc });
      continue;
    }

    if (neighbor.player !== piece.player && jr >= 0 && jr <= 7 && jc >= 0 && jc <= 7 && !b[jr][jc]) {
      captures.push({ fr: r, fc: c, tr: jr, tc: jc, cr: nr, cc: nc });
    }
  }

  return captures.length > 0 ? captures : simple;
}

function captureMoves(b: Board, r: number, c: number): Move[] {
  return pieceMoves(b, r, c).filter((move) => move.cr !== undefined);
}

function allMoves(b: Board, player: 0 | 1): Move[] {
  const captures: Move[] = [];
  const simple: Move[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (b[r][c]?.player !== player) continue;
      for (const move of pieceMoves(b, r, c)) {
        if (move.cr !== undefined) captures.push(move);
        else simple.push(move);
      }
    }
  }

  return captures.length > 0 ? captures : simple;
}

function applyMove(b: Board, move: Move): Board {
  const next = clone(b);
  const piece = next[move.fr][move.fc];
  if (!piece) return next;

  next[move.fr][move.fc] = null;
  next[move.tr][move.tc] = piece;

  if (move.cr !== undefined && move.cc !== undefined) {
    next[move.cr][move.cc] = null;
  }

  if ((piece.player === 0 && move.tr === 0) || (piece.player === 1 && move.tr === 7)) {
    next[move.tr][move.tc] = { ...piece, king: true };
  }

  return next;
}

function evaluate(b: Board): number {
  let score = 0;
  for (const row of b) {
    for (const piece of row) {
      if (!piece) continue;
      const value = piece.king ? 4 : 1;
      score += piece.player === 1 ? value : -value;
    }
  }
  return score;
}

function minimax(b: Board, depth: number, isAiTurn: boolean, alpha: number, beta: number): number {
  const player: 0 | 1 = isAiTurn ? 1 : 0;
  const moves = allMoves(b, player);
  if (depth === 0 || moves.length === 0) return evaluate(b);

  if (isAiTurn) {
    let best = -Infinity;
    for (const move of moves) {
      best = Math.max(best, minimax(applyMove(b, move), depth - 1, false, alpha, beta));
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const move of moves) {
    best = Math.min(best, minimax(applyMove(b, move), depth - 1, true, alpha, beta));
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function bestAiMove(b: Board): Move | null {
  const moves = allMoves(b, 1);
  if (moves.length === 0) return null;

  return moves
    .map((move) => ({ move, value: minimax(applyMove(b, move), 3, false, -Infinity, Infinity) }))
    .sort((a, b) => b.value - a.value)[0].move;
}

function applyAiTurn(b: Board): Board {
  let current = b;
  let move = bestAiMove(current);

  while (move) {
    current = applyMove(current, move);
    if (move.cr === undefined) break;

    const chain = captureMoves(current, move.tr, move.tc);
    if (chain.length === 0) break;

    move = chain
      .map((candidate) => ({ candidate, value: minimax(applyMove(current, candidate), 2, false, -Infinity, Infinity) }))
      .sort((a, b) => b.value - a.value)[0].candidate;
  }

  return current;
}

export default function CheckersGame({
  accent,
  onGameOver,
}: {
  accent: Accent;
  onGameOver: (s: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [board, setBoard] = useState<Board>(emptyBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [tally, setTally] = useState({ wins: 0, losses: 0 });
  const [message, setMessage] = useState("Capture quando houver uma jogada destacada.");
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

  function startGame() {
    if (aiTimeout.current) clearTimeout(aiTimeout.current);
    setBoard(emptyBoard());
    setSelected(null);
    setValidMoves([]);
    setMessage("Suas peças começam embaixo. Capturas são obrigatórias.");
    setPhase("playing");
  }

  function end(winner: 0 | 1) {
    const isWin = winner === 0;
    const next = { wins: tally.wins + (isWin ? 1 : 0), losses: tally.losses + (isWin ? 0 : 1) };
    setTally(next);
    try {
      window.localStorage.setItem(TALLY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setMessage(isWin ? "Você venceu a partida." : "A IA venceu a partida.");
    setPhase("over");
    onGameOver(isWin ? 1 : 0);
  }

  function finishHumanTurn(next: Board) {
    if (allMoves(next, 1).length === 0) {
      setBoard(next);
      end(0);
      return;
    }

    setBoard(next);
    setMessage("A IA está pensando...");

    aiTimeout.current = setTimeout(() => {
      const afterAi = applyAiTurn(next);
      setBoard(afterAi);

      if (allMoves(afterAi, 0).length === 0) {
        end(1);
        return;
      }

      setMessage(allMoves(afterAi, 0).some((move) => move.cr !== undefined) ? "Você tem uma captura obrigatória." : "Sua vez.");
    }, 420);
  }

  function clickCell(r: number, c: number) {
    if (phase !== "playing") return;

    const piece = board[r][c];

    if (selected) {
      const move = validMoves.find((candidate) => candidate.tr === r && candidate.tc === c);
      if (move) {
        const next = applyMove(board, move);
        const moreCaptures = move.cr !== undefined ? captureMoves(next, r, c) : [];

        if (moreCaptures.length > 0) {
          setBoard(next);
          setSelected([r, c]);
          setValidMoves(moreCaptures);
          setMessage("Boa captura. Continue com a mesma peça.");
          return;
        }

        setSelected(null);
        setValidMoves([]);
        finishHumanTurn(next);
        return;
      }

      if (selected[0] === r && selected[1] === c) {
        setSelected(null);
        setValidMoves([]);
        setMessage("Seleção cancelada.");
        return;
      }

      setMessage("Movimento inválido. Use uma casa destacada.");
    }

    if (piece?.player === 0) {
      const moves = allMoves(board, 0).filter((move) => move.fr === r && move.fc === c);
      if (moves.length === 0) {
        setMessage(allMoves(board, 0).some((move) => move.cr !== undefined) ? "Existe uma captura obrigatória com outra peça." : "Essa peça não tem movimento disponível.");
        return;
      }
      setSelected([r, c]);
      setValidMoves(moves);
      setMessage(moves.some((move) => move.cr !== undefined) ? "Captura obrigatória destacada." : "Escolha um destino destacado.");
      return;
    }

    setSelected(null);
    setValidMoves([]);
    setMessage("Selecione uma peça sua.");
  }

  const targetCells = new Set(validMoves.map((move) => `${move.tr},${move.tc}`));

  return (
    <div className="flex w-full flex-col items-center">
      {phase !== "idle" && (
        <div className="mb-3 flex w-full max-w-[560px] items-center justify-between gap-3 font-mono text-xs text-muted">
          <span><span className="text-cyan">{tally.wins}V</span> · <span className="text-amber">{tally.losses}D</span></span>
          <span className="truncate text-right text-ink">{message}</span>
        </div>
      )}

      <div className="relative w-full max-w-[560px]">
        <div className="grid overflow-hidden rounded-xl border border-white/10" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}>
          {board.map((row, r) => row.map((cell, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            const isTarget = targetCells.has(`${r},${c}`);

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => clickCell(r, c)}
                aria-label={`Casa ${r + 1}, ${c + 1}`}
                className={`flex aspect-square items-center justify-center transition ${
                  isDark
                    ? isTarget ? "bg-cyan/25 ring-2 ring-inset ring-cyan/45" : isSelected ? "bg-violet/30" : "bg-white/8 hover:bg-white/12"
                    : "bg-void"
                }`}
              >
                {cell && (
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition sm:h-10 sm:w-10 ${
                    cell.player === 0
                      ? isSelected ? "bg-violet text-ink shadow-glow-violet" : "bg-ink/90 text-void"
                      : "border border-white/20 bg-panel text-ink"
                  }`}>
                    {cell.king ? "D" : ""}
                  </span>
                )}
                {isTarget && !cell && <span className="h-3 w-3 rounded-full bg-cyan/65" />}
              </button>
            );
          }))}
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 p-6 text-center backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-cyan" />
              <span className="font-mono text-xs text-muted">IA estratégica</span>
            </div>
            <p className="max-w-xs font-body text-sm text-muted">
              Capture peças obrigatoriamente, continue capturando quando houver sequência e promova peças no fundo do tabuleiro.
            </p>
            <button
              type="button"
              onClick={startGame}
              className={`rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              Jogar contra a IA
            </button>
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            <p className="font-display text-xl font-semibold text-ink">{message}</p>
            <button
              type="button"
              onClick={startGame}
              className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Novo jogo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
