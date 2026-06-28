"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, Timer } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const ROWS = 13;
const COLS = 13;
const MAX_TIME = 120;

type Cell = { walls: [boolean, boolean, boolean, boolean] }; // N E S W
type Phase = "idle" | "playing" | "over" | "lost";

function dateSeeded(): number {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function seededRng(seed: number) {
  let s = (seed ^ 0xdeadbeef) >>> 0;
  return () => {
    s = Math.imul(s ^ (s >>> 15), s | 1);
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61);
    return ((s ^ (s >>> 14)) >>> 0) / 0xffffffff;
  };
}

function generateMaze(rng: () => number): Cell[][] {
  const cells: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ walls: [true, true, true, true] }))
  );
  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  const DIRS: [number, number, number, number][] = [
    [-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1],
  ]; // [dr, dc, wallIndex, oppositeWallIndex]

  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const neighbors = DIRS
      .map(([dr, dc, wi, owi]) => {
        const nr = r + dr, nc = c + dc;
        return nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !visited[nr][nc]
          ? [nr, nc, wi, owi] as [number, number, number, number]
          : null;
      })
      .filter((x): x is [number, number, number, number] => x !== null)
      .sort(() => rng() - 0.5);

    if (neighbors.length) {
      const [nr, nc, wi, owi] = neighbors[0];
      cells[r][c].walls[wi] = false;
      cells[nr][nc].walls[owi] = false;
      visited[nr][nc] = true;
      stack.push([nr, nc]);
    } else {
      stack.pop();
    }
  }
  return cells;
}

function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

const CELL_PX = 26;

export default function MazeGame({
  bestTime, accent, onGameOver,
}: { bestTime: number; accent: Accent; onGameOver: (s: number, upd?: boolean) => void }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [maze, setMaze] = useState<Cell[][] | null>(null);
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [elapsed, setElapsed] = useState(0);
  const phaseRef = useRef<Phase>("idle");
  const posRef = useRef<[number, number]>([0, 0]);
  const mazeRef = useRef<Cell[][] | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const elapsedRef = useRef(0);
  const runRef = useRef(0);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => () => clearInterval(timerRef.current), []);

  function startGame() {
    runRef.current += 1;
    const rng = seededRng(dateSeeded() + runRef.current * 97);
    const m = generateMaze(rng);
    mazeRef.current = m;
    posRef.current = [0, 0];
    elapsedRef.current = 0;
    setMaze(m);
    setPos([0, 0]);
    setElapsed(0);
    setPhase("playing");
    phaseRef.current = "playing";
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const next = elapsedRef.current + 1;
      elapsedRef.current = next;
      setElapsed(next);
      if (next >= MAX_TIME) {
        clearInterval(timerRef.current);
        phaseRef.current = "lost";
        setPhase("lost");
        onGameOver(MAX_TIME, false);
      }
    }, 1000);
  }

  const move = useCallback((dr: number, dc: number) => {
    if (phaseRef.current !== "playing" || !mazeRef.current) return;
    const [r, c] = posRef.current;
    const nr = r + dr, nc = c + dc;
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;

    // Check wall: dr=-1→N=0, dc=1→E=1, dr=1→S=2, dc=-1→W=3
    const wallIdx = dr === -1 ? 0 : dc === 1 ? 1 : dr === 1 ? 2 : 3;
    if (mazeRef.current[r][c].walls[wallIdx]) return;

    posRef.current = [nr, nc];
    setPos([nr, nc]);

    if (nr === ROWS - 1 && nc === COLS - 1) {
      clearInterval(timerRef.current);
      phaseRef.current = "over";
      setPhase("over");
      const t = elapsedRef.current;
      onGameOver(t, true);
    }
  }, [onGameOver]);

  useEffect(() => {
    const map: Record<string, [number, number]> = {
      ArrowUp: [-1, 0], w: [-1, 0],
      ArrowDown: [1, 0], s: [1, 0],
      ArrowLeft: [0, -1], a: [0, -1],
      ArrowRight: [0, 1], d: [0, 1],
    };
    function onKey(e: KeyboardEvent) {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (map[k]) { e.preventDefault(); move(...map[k]); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const W = COLS * CELL_PX + 1;
  const H = ROWS * CELL_PX + 1;
  const today = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

  const dpadBtn = "flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ink active:scale-95";

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-3 flex w-full max-w-[520px] items-center justify-between font-mono text-xs text-muted">
        <span className="flex items-center gap-1.5"><Timer className="h-3.5 w-3.5" />{formatTime(elapsed)} / 2:00</span>
        <span className="rounded-full border border-white/10 bg-panel px-2 py-0.5">Labirinto · {today}</span>
        {bestTime > 0 && <span>Recorde <span className="text-ink">{formatTime(bestTime)}</span></span>}
      </div>

      <div className="relative w-full max-w-[520px]">
        <svg
          width={W} height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="aspect-square w-full rounded-xl border border-white/10 bg-void"
        >
          {maze && maze.map((row, r) =>
            row.map((cell, c) => {
              const x = c * CELL_PX, y = r * CELL_PX;
              return (
                <g key={`${r}-${c}`}>
                  {cell.walls[0] && <line x1={x} y1={y} x2={x + CELL_PX} y2={y} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />}
                  {cell.walls[1] && <line x1={x + CELL_PX} y1={y} x2={x + CELL_PX} y2={y + CELL_PX} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />}
                  {cell.walls[2] && r === ROWS - 1 && <line x1={x} y1={y + CELL_PX} x2={x + CELL_PX} y2={y + CELL_PX} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />}
                  {cell.walls[3] && c === 0 && <line x1={x} y1={y} x2={x} y2={y + CELL_PX} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />}
                </g>
              );
            })
          )}
          {/* Goal */}
          <rect x={(COLS - 1) * CELL_PX + 4} y={(ROWS - 1) * CELL_PX + 4} width={CELL_PX - 8} height={CELL_PX - 8} fill="#29E6E040" rx={3} />
          {/* Player */}
          <circle
            cx={pos[1] * CELL_PX + CELL_PX / 2}
            cy={pos[0] * CELL_PX + CELL_PX / 2}
            r={8}
            fill="#B14EFF"
            style={{ filter: "drop-shadow(0 0 4px #B14EFF)" }}
          />
        </svg>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 backdrop-blur-sm">
            <p className="px-4 text-center font-mono text-[10px] uppercase tracking-wider text-muted">
              Encontre a saída em até 2 minutos. Cada tentativa muda o caminho.
            </p>
            <button type="button" onClick={startGame} className={`flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}>
              <Play className="h-4 w-4" strokeWidth={2.5} /> Entrar no labirinto
            </button>
          </div>
        )}

        {(phase === "over" || phase === "lost") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {phase === "over" && bestTime > 0 && elapsed < bestTime && <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">Novo recorde!</span>}
            <p className="font-display text-xl font-semibold text-ink">{phase === "over" ? "Saída encontrada!" : "Tempo esgotado"}</p>
            <p className="font-mono text-sm text-muted">{phase === "over" ? formatTime(elapsed) : "Tente outro caminho"}</p>
            <button type="button" onClick={startGame} className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90">
              <RotateCcw className="h-3.5 w-3.5" /> Jogar de novo
            </button>
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="mt-4 grid grid-cols-3 gap-1.5 sm:hidden">
          <span /><button onClick={() => move(-1, 0)} className={dpadBtn}><ArrowUp className="h-4 w-4" /></button><span />
          <button onClick={() => move(0, -1)} className={dpadBtn}><ArrowLeft className="h-4 w-4" /></button>
          <button onClick={() => move(1, 0)} className={dpadBtn}><ArrowDown className="h-4 w-4" /></button>
          <button onClick={() => move(0, 1)} className={dpadBtn}><ArrowRight className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
