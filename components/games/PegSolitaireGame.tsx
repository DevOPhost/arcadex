"use client";

import { useState } from "react";
import { Play, RotateCcw, Undo2 } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const ROWS = 7;
const COLS = 7;
const VALID = new Set([
  "0,2","0,3","0,4","1,2","1,3","1,4",
  "2,0","2,1","2,2","2,3","2,4","2,5","2,6",
  "3,0","3,1","3,2","3,3","3,4","3,5","3,6",
  "4,0","4,1","4,2","4,3","4,4","4,5","4,6",
  "5,2","5,3","5,4","6,2","6,3","6,4",
]);

const key = (r: number, c: number) => `${r},${c}`;

type Board = Record<string, boolean>; // true=peg, false=empty
type Phase = "idle" | "playing" | "over";

function initialBoard(): Board {
  const b: Board = {};
  VALID.forEach((k) => { b[k] = true; });
  b["3,3"] = false; // center empty
  return b;
}

function pegCount(b: Board) { return Object.values(b).filter(Boolean).length; }

function validJumps(b: Board, r: number, c: number): [number, number][] {
  const dirs = [[0,2],[0,-2],[2,0],[-2,0]] as [number,number][];
  return dirs.filter(([dr, dc]) => {
    const mr = r + dr/2, mc = c + dc/2;
    const tr = r + dr, tc = c + dc;
    return (
      VALID.has(key(tr,tc)) &&
      VALID.has(key(mr,mc)) &&
      b[key(tr,tc)] === false &&
      b[key(mr,mc)] === true
    );
  }).map(([dr,dc]) => [r+dr, c+dc] as [number,number]);
}

function hasAnyMove(b: Board): boolean {
  return Object.entries(b).some(([k, hasPeg]) => {
    if (!hasPeg) return false;
    const [r, c] = k.split(",").map(Number);
    return validJumps(b, r, c).length > 0;
  });
}

export default function PegSolitaireGame({
  bestScore, accent, onGameOver,
}: { bestScore: number; accent: Accent; onGameOver: (s: number, upd?: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [board, setBoard] = useState<Board>(initialBoard());
  const [selected, setSelected] = useState<[number,number] | null>(null);
  const [history, setHistory] = useState<Board[]>([]);

  function start() {
    const b = initialBoard();
    setBoard(b);
    setSelected(null);
    setHistory([]);
    setPhase("playing");
  }

  function clickCell(r: number, c: number) {
    if (phase !== "playing") return;
    const hasPeg = board[key(r,c)];

    if (selected) {
      const [sr, sc] = selected;
      const jumps = validJumps(board, sr, sc);
      const isTarget = jumps.some(([jr,jc]) => jr===r && jc===c);

      if (isTarget) {
        // Execute jump
        const next = { ...board };
        next[key(sr,sc)] = false;
        next[key((sr+r)/2, (sc+c)/2)] = false;
        next[key(r,c)] = true;
        setHistory(h => [...h, board]);
        setSelected(null);
        setBoard(next);

        if (!hasAnyMove(next)) {
          const pegs = pegCount(next);
          setPhase("over");
          const isNew = bestScore === 0 || pegs < bestScore;
          onGameOver(pegs, isNew);
        }
        return;
      }
      if (sr === r && sc === c) { setSelected(null); return; }
    }

    if (hasPeg) {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  }

  function undo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setBoard(prev);
    setHistory(h => h.slice(0, -1));
    setSelected(null);
    if (phase === "over") setPhase("playing");
  }

  const pegs = pegCount(board);
  const selJumps = selected ? validJumps(board, selected[0], selected[1]) : [];

  return (
    <div className="flex flex-col items-center">
      {phase !== "idle" && (
        <div className="mb-3 flex w-full items-center justify-between font-mono text-xs text-muted">
          <span>Peças <span className="font-bold text-ink">{pegs}</span></span>
          {bestScore > 0 && <span>Recorde <span className="text-ink">{bestScore}</span></span>}
        </div>
      )}

      <div className="relative">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${COLS}, 2.2rem)` }}>
          {Array.from({ length: ROWS * COLS }).map((_, idx) => {
            const r = Math.floor(idx / COLS), c = idx % COLS;
            const k = key(r, c);
            if (!VALID.has(k)) return <div key={idx} className="h-9 w-9" />;

            const hasPeg = board[k];
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isTarget = selJumps.some(([jr,jc]) => jr===r && jc===c);

            return (
              <button
                key={idx}
                onClick={() => clickCell(r, c)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  isTarget
                    ? "border-cyan/60 bg-cyan/15 ring-1 ring-cyan/40"
                    : isSel
                    ? "border-violet bg-violet/20"
                    : hasPeg
                    ? "border-white/15 bg-panel hover:border-white/30"
                    : "border-white/5 bg-void"
                }`}
              >
                {hasPeg && (
                  <span className={`h-5 w-5 rounded-full ${isSel ? "bg-violet shadow-glow-violet" : "bg-ink/80"}`} />
                )}
              </button>
            );
          })}
        </div>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 backdrop-blur-sm">
            <p className="px-6 text-center font-mono text-[10px] uppercase tracking-wider text-muted">
              Pule peças para eliminá-las. Deixe o mínimo possível.
            </p>
            <button onClick={start} className={`flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}>
              <Play className="h-4 w-4" strokeWidth={2.5} /> Iniciar
            </button>
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {pegs === 1 && <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">Perfeito!</span>}
            <p className="font-display text-xl font-semibold text-ink">{pegs} peça{pegs !== 1 ? "s" : ""} restante{pegs !== 1 ? "s" : ""}</p>
            {bestScore > 0 && pegs <= bestScore && <p className="font-mono text-sm text-muted">Novo recorde!</p>}
            <div className="flex gap-2">
              <button onClick={start} className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"><RotateCcw className="h-3.5 w-3.5" /> Novo jogo</button>
              {history.length > 0 && <button onClick={undo} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-body text-xs text-ink transition hover:border-white/30"><Undo2 className="h-3.5 w-3.5" /> Desfazer</button>}
            </div>
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="mt-4 flex gap-2">
          <button onClick={undo} disabled={history.length === 0} className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-body text-xs text-muted transition hover:border-white/30 hover:text-ink disabled:opacity-40">
            <Undo2 className="h-3.5 w-3.5" /> Desfazer
          </button>
          <button onClick={start} className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-body text-xs text-muted transition hover:border-white/30 hover:text-ink">
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
      )}
    </div>
  );
}
