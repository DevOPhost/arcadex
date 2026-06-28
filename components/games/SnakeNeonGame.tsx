"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trophy } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentText, accentGlow } from "@/lib/accent";

const GRID = 20;
const CELL = 18;
const SIZE = GRID * CELL;
const BASE_TICK_MS = 150;
const MIN_TICK_MS = 80;

type Point = { x: number; y: number };
type GameState = "idle" | "playing" | "paused" | "gameover";

const COLOR_BG = "#0A0A12";
const COLOR_GRID = "rgba(255,255,255,0.05)";
const COLOR_SNAKE_HEAD = "#B14EFF";
const COLOR_SNAKE_BODY = "rgba(177,78,255,0.75)";
const COLOR_FOOD = "#29E6E0";
const COLOR_BONUS = "#FFB400";

function randomEmptyCell(occupied: Point[]): Point {
  let p: Point;
  let guard = 0;
  do {
    p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
    guard++;
  } while (occupied.some((o) => o.x === p.x && o.y === p.y) && guard < 400);
  return p;
}

function startingSnake(): Point[] {
  return [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
}

export default function SnakeNeonGame({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<GameState>("idle");
  const [displayScore, setDisplayScore] = useState(0);
  const [newRecord, setNewRecord] = useState(false);

  const stateRef = useRef<GameState>("idle");
  const scoreRef = useRef(0);
  const bestRef = useRef(bestScore);
  const snakeRef = useRef<Point[]>(startingSnake());
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const queuedDirRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 14, y: 10 });
  const bonusRef = useRef<{ point: Point; expiresAt: number } | null>(null);
  const lastMoveRef = useRef(0);
  const rafRef = useRef<number>();
  const loopQueuedRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    bestRef.current = bestScore;
  }, [bestScore]);

  function resetGame() {
    snakeRef.current = startingSnake();
    dirRef.current = { x: 1, y: 0 };
    queuedDirRef.current = { x: 1, y: 0 };
    foodRef.current = randomEmptyCell(snakeRef.current);
    bonusRef.current = null;
    lastMoveRef.current = 0;
    scoreRef.current = 0;
    setDisplayScore(0);
    setNewRecord(false);
  }

  function handleStart() {
    resetGame();
    setState("playing");
  }

  function handlePauseToggle() {
    setState((s) => (s === "playing" ? "paused" : s === "paused" ? "playing" : s));
  }

  function setDirection(dx: number, dy: number) {
    if (stateRef.current !== "playing") return;
    const cur = dirRef.current;
    if (cur.x === -dx && cur.y === -dy) return; // can't reverse into yourself
    queuedDirRef.current = { x: dx, y: dy };
  }

  // keyboard controls
  useEffect(() => {
    const map: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      w: [0, -1],
      ArrowDown: [0, 1],
      s: [0, 1],
      ArrowLeft: [-1, 0],
      a: [-1, 0],
      ArrowRight: [1, 0],
      d: [1, 0],
    };

    function onKey(e: KeyboardEvent) {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (map[key]) {
        e.preventDefault();
        setDirection(...map[key]);
      } else if (e.key === " " || e.key === "Escape") {
        e.preventDefault();
        handlePauseToggle();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // swipe controls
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
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
      if (Math.abs(dx) > Math.abs(dy)) setDirection(dx > 0 ? 1 : -1, 0);
      else setDirection(0, dy > 0 ? 1 : -1);
    }
    touchStart.current = null;
  }

  // main game loop — runs once; reads/writes only refs so it never goes stale
  useEffect(() => {
    function tickMs() {
      return Math.max(MIN_TICK_MS, BASE_TICK_MS - Math.floor(scoreRef.current / 5) * 4);
    }

    function maybeSpawnBonus() {
      if (!bonusRef.current && scoreRef.current > 0 && scoreRef.current % 4 === 0 && Math.random() < 0.6) {
        bonusRef.current = {
          point: randomEmptyCell([...snakeRef.current, foodRef.current]),
          expiresAt: performance.now() + 5000,
        };
      }
    }

    function endGame() {
      setNewRecord(scoreRef.current > bestRef.current);
      setState("gameover");
      onGameOver(scoreRef.current);
    }

    function step() {
      dirRef.current = queuedDirRef.current;
      const head = snakeRef.current[0];
      const next: Point = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y };

      if (next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID) return endGame();
      if (snakeRef.current.some((s) => s.x === next.x && s.y === next.y)) return endGame();

      const newSnake = [next, ...snakeRef.current];
      let grew = false;

      if (next.x === foodRef.current.x && next.y === foodRef.current.y) {
        grew = true;
        scoreRef.current += 1;
        setDisplayScore(scoreRef.current);
        foodRef.current = randomEmptyCell(newSnake);
        maybeSpawnBonus();
      } else if (
        bonusRef.current &&
        next.x === bonusRef.current.point.x &&
        next.y === bonusRef.current.point.y
      ) {
        grew = true;
        scoreRef.current += 5;
        setDisplayScore(scoreRef.current);
        bonusRef.current = null;
      }

      if (bonusRef.current && performance.now() > bonusRef.current.expiresAt) {
        bonusRef.current = null;
      }

      if (!grew) newSnake.pop();
      snakeRef.current = newSnake;
    }

    function draw(ctx: CanvasRenderingContext2D) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = COLOR_BG;
      ctx.fillRect(0, 0, SIZE, SIZE);

      ctx.strokeStyle = COLOR_GRID;
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(SIZE, i * CELL);
        ctx.stroke();
      }

      const f = foodRef.current;
      ctx.fillStyle = COLOR_FOOD;
      ctx.shadowColor = COLOR_FOOD;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(f.x * CELL + CELL / 2, f.y * CELL + CELL / 2, CELL / 2.6, 0, Math.PI * 2);
      ctx.fill();

      const b = bonusRef.current;
      if (b) {
        ctx.fillStyle = COLOR_BONUS;
        ctx.shadowColor = COLOR_BONUS;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(b.point.x * CELL + CELL / 2, b.point.y * CELL + CELL / 2, CELL / 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 8;
      ctx.shadowColor = COLOR_SNAKE_HEAD;
      snakeRef.current.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? COLOR_SNAKE_HEAD : COLOR_SNAKE_BODY;
        ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
      });
      ctx.shadowBlur = 0;
    }

    function queueLoop() {
      if (loopQueuedRef.current) return;
      loopQueuedRef.current = true;
      rafRef.current = requestAnimationFrame(loop);
    }

    function loop(timestamp: number) {
      loopQueuedRef.current = false;
      if (document.hidden) return;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx) draw(ctx);

      if (stateRef.current === "playing") {
        if (!lastMoveRef.current) lastMoveRef.current = timestamp;
        if (timestamp - lastMoveRef.current >= tickMs()) {
          lastMoveRef.current = timestamp;
          step();
        }
      }

      queueLoop();
    }

    function onVisibilityChange() {
      if (!document.hidden) queueLoop();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    queueLoop();
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      loopQueuedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dpadBtn =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ink transition active:scale-95 active:bg-white/10";

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex w-full items-center justify-between">
        <div className="font-mono text-sm text-muted">
          Pontos <span className="text-lg font-bold text-ink">{displayScore}</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-sm text-muted">
          <Trophy className={`h-3.5 w-3.5 ${accentText[accent]}`} />
          Recorde <span className="text-ink">{Math.max(bestScore, displayScore)}</span>
        </div>
      </div>

      <div className="relative w-full max-w-[440px] lg:max-w-[520px]">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          role="img"
          aria-label="Área de jogo Snake Neon"
          className="w-full touch-none rounded-xl border border-white/10"
        />

        {state === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/80 backdrop-blur-sm">
            <button
              onClick={handleStart}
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

        {state === "paused" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/80 backdrop-blur-sm">
            <p className="font-display text-xl font-semibold text-ink">Pausado</p>
            <button
              onClick={handlePauseToggle}
              className="flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink transition hover:bg-violet/90"
            >
              <Play className="h-4 w-4" strokeWidth={2.5} />
              Continuar
            </button>
          </div>
        )}

        {state === "gameover" && (
          <div aria-live="polite" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {newRecord && (
              <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="font-display text-2xl font-semibold text-ink">Fim de jogo</p>
            <p className="font-mono text-sm text-muted">
              {displayScore} pontos · recorde {Math.max(bestScore, displayScore)}
            </p>
            <button
              onClick={handleStart}
              className="mt-2 flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <RotateCcw className="h-4 w-4" />
              Jogar novamente
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        {state === "playing" && (
          <button onClick={handlePauseToggle} className={dpadBtn} aria-label="Pausar">
            <Pause className="h-4 w-4" />
          </button>
        )}
        {(state === "playing" || state === "paused" || state === "gameover") && (
          <button onClick={handleStart} className={dpadBtn} aria-label="Reiniciar">
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      {(state === "playing" || state === "paused") && (
        <div className="mt-5 grid grid-cols-3 gap-2 sm:hidden">
          <span />
          <button onClick={() => setDirection(0, -1)} className={dpadBtn} aria-label="Cima">
            <ArrowUp className="h-4 w-4" />
          </button>
          <span />
          <button onClick={() => setDirection(-1, 0)} className={dpadBtn} aria-label="Esquerda">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button onClick={() => setDirection(0, 1)} className={dpadBtn} aria-label="Baixo">
            <ArrowDown className="h-4 w-4" />
          </button>
          <button onClick={() => setDirection(1, 0)} className={dpadBtn} aria-label="Direita">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
