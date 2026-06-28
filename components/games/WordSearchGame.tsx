"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Timer, CheckCircle2 } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";
import { randomPuzzle, WordSearchPuzzle } from "@/lib/wordsearch-data";

type Phase = "idle" | "playing" | "over";

function cellKey(r: number, c: number) { return `${r}-${c}`; }

function selectedLetters(
  grid: string[][],
  start: [number, number] | null,
  end: [number, number] | null
): { cells: Set<string>; word: string } {
  if (!start || !end) return { cells: new Set(), word: "" };
  const [r1, c1] = start;
  const [r2, c2] = end;
  const dr = r2 - r1; const dc = c2 - c1;
  const len = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
  const sr = dr === 0 ? 0 : dr > 0 ? 1 : -1;
  const sc = dc === 0 ? 0 : dc > 0 ? 1 : -1;
  // Only allow straight lines (horizontal, vertical, diagonal)
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) {
    return { cells: new Set(), word: "" };
  }
  const cells = new Set<string>();
  let word = "";
  for (let i = 0; i < len; i++) {
    const r = r1 + sr * i;
    const c = c1 + sc * i;
    cells.add(cellKey(r, c));
    word += grid[r][c];
  }
  return { cells, word };
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function WordSearchGame({
  bestTime,
  accent,
  onGameOver,
}: {
  bestTime: number;
  accent: Accent;
  onGameOver: (score: number, updateBest?: boolean) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [puzzle, setPuzzle] = useState<WordSearchPuzzle | null>(null);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const [selecting, setSelecting] = useState<{ start: [number,number]; end: [number,number] } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const phaseRef = useRef<Phase>("idle");
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => () => clearInterval(timerRef.current), []);

  function startGame() {
    const p = randomPuzzle();
    setPuzzle(p);
    setFound(new Set());
    setFoundCells(new Set());
    setSelecting(null);
    setElapsed(0);
    setPhase("playing");
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }

  function handleCellDown(r: number, c: number, event: React.PointerEvent<HTMLButtonElement>) {
    if (phase !== "playing") return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelecting({ start: [r, c], end: [r, c] });
  }

  function handleCellEnter(r: number, c: number) {
    if (!selecting) return;
    setSelecting((s) => s ? { ...s, end: [r, c] } : null);
  }

  function cellFromPointer(event: React.PointerEvent): [number, number] | null {
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLButtonElement>("[data-word-cell='true']");

    if (!target || !gridRef.current?.contains(target)) return null;
    const r = Number(target.dataset.row);
    const c = Number(target.dataset.col);
    if (Number.isNaN(r) || Number.isNaN(c)) return null;
    return [r, c];
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!selecting) return;
    event.preventDefault();
    const cell = cellFromPointer(event);
    if (cell) handleCellEnter(cell[0], cell[1]);
  }

  function finishSelection() {
    if (!selecting || !puzzle) return;
    const { cells, word } = selectedLetters(puzzle.grid, selecting.start, selecting.end);
    const reversed = word.split("").reverse().join("");
    const matched = puzzle.words.find((w) => w === word || w === reversed);

    if (matched && !found.has(matched)) {
      const nextFound = new Set(found).add(matched);
      const nextFoundCells = new Set([...foundCells, ...cells]);
      setFound(nextFound);
      setFoundCells(nextFoundCells);

      if (nextFound.size === puzzle.words.length) {
        clearInterval(timerRef.current);
        setPhase("over");
        onGameOver(elapsed, true);
      }
    }
    setSelecting(null);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!selecting) return;
    event.preventDefault();
    finishSelection();
  }

  const { cells: selCells } = puzzle && selecting
    ? selectedLetters(puzzle.grid, selecting.start, selecting.end)
    : { cells: new Set<string>() };

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-8">
          <p className="font-mono text-sm text-muted">
            {bestTime > 0 ? `Recorde: ${formatTime(bestTime)}` : "Encontre todas as palavras o mais rápido possível"}
          </p>
          <button
            type="button"
            onClick={startGame}
            className={`flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
          >
            <Play className="h-4 w-4" strokeWidth={2.5} />
            Iniciar
          </button>
        </div>
      )}

      {puzzle && (phase === "playing" || phase === "over") && (
        <div className="w-full max-w-[520px]">
          <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" /> {formatTime(elapsed)}
            </span>
            <span className="rounded-full border border-white/10 bg-panel px-2 py-0.5">{puzzle.category}</span>
            <span>{found.size}/{puzzle.words.length} encontradas</span>
          </div>

          {/* Grid */}
          <div
            ref={gridRef}
            className="touch-none select-none rounded-xl border border-white/10 bg-void p-2"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerUp}
            onPointerUp={handlePointerUp}
            aria-label="Grade do caça-palavras"
          >
            {puzzle.grid.map((row, r) => (
              <div key={r} className="grid" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
                {row.map((letter, c) => {
                  const key = cellKey(r, c);
                  const isFound = foundCells.has(key);
                  const isSel = selCells.has(key);
                  return (
                    <button
                      key={c}
                      type="button"
                      data-word-cell="true"
                      data-row={r}
                      data-col={c}
                      onPointerDown={(event) => handleCellDown(r, c, event)}
                      aria-label={`Letra ${letter}, linha ${r + 1}, coluna ${c + 1}`}
                      className={`flex aspect-square w-full items-center justify-center rounded font-mono text-[11px] font-bold transition sm:text-sm ${
                        isFound ? "bg-cyan/25 text-cyan" :
                        isSel ? "bg-violet/35 text-violet" :
                        "text-ink/80 hover:bg-white/5"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Word list */}
          <div className="mt-3 flex flex-wrap gap-2">
            {puzzle.words.map((w) => (
              <span
                key={w}
                className={`flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                  found.has(w)
                    ? "border-cyan/30 bg-cyan/10 text-cyan"
                    : "border-white/10 text-muted"
                }`}
              >
                {found.has(w) && <CheckCircle2 className="h-3 w-3" />}
                {w}
              </span>
            ))}
          </div>

          {phase === "over" && (
            <div aria-live="polite" className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-cyan/20 bg-cyan/5 py-5 text-center">
              {elapsed < bestTime && bestTime > 0 && (
                <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                  Novo recorde!
                </span>
              )}
              <p className="font-display text-lg font-semibold text-ink">
                Concluído em {formatTime(elapsed)}!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Jogar novamente
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
