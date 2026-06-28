"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const W = 320;
const H = 480;
const BASE_SPEED = 2.2;
const BLOCK_H = 28;
const STARTING_W = 200;
const MIN_W = 10;

type Block = { x: number; w: number; y: number };
type Phase = "idle" | "playing" | "over";

const BLOCK_COLORS = ["#B14EFF", "#29E6E0", "#FFB400", "#B14EFF", "#29E6E0"];

export default function TowerGame({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<Phase>("idle");
  const stackRef = useRef<Block[]>([]);
  const movingRef = useRef({ x: 0, dir: 1 });
  const speedRef = useRef(BASE_SPEED);
  const scoreRef = useRef(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [combo, setCombo] = useState(0);
  const [newRecord, setNewRecord] = useState(false);
  const rafRef = useRef<number>();
  const loopQueuedRef = useRef(false);
  const comboRef = useRef(0);

  function setPhaseSync(p: Phase) {
    phaseRef.current = p;
    setPhase(p);
  }

  const drop = useCallback(() => {
    if (phaseRef.current !== "playing") return;

    const stack = stackRef.current;
    const top = stack[stack.length - 1];
    const mover = movingRef.current;
    const blockW = top.w;
    const mx = mover.x;

    // Overlap calculation
    const left = Math.max(mx, top.x);
    const right = Math.min(mx + blockW, top.x + blockW);
    const overlap = right - left;

    if (overlap <= 0) {
      // Missed completely
      setPhaseSync("over");
      const s = scoreRef.current;
      setNewRecord(s > bestScore);
      onGameOver(s);
      return;
    }

    const perfect = Math.abs(overlap - blockW) < 4;
    const newBlock: Block = {
      x: left,
      w: overlap,
      y: top.y - BLOCK_H,
    };
    stack.push(newBlock);

    if (perfect) {
      comboRef.current += 1;
      setCombo(comboRef.current);
    } else {
      comboRef.current = 0;
      setCombo(0);
    }

    const gained = perfect ? 2 : 1;
    scoreRef.current += gained;
    setDisplayScore(scoreRef.current);

    // Accelerate slightly every 5 blocks
    if (stack.length % 5 === 0) {
      speedRef.current = Math.min(BASE_SPEED + stack.length * 0.12, 7);
    }

    // Next mover starts from a random side
    movingRef.current = {
      x: Math.random() < 0.5 ? -newBlock.w : W,
      dir: Math.random() < 0.5 ? 1 : -1,
    };
  }, [bestScore, onGameOver]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (phaseRef.current === "playing") drop();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drop]);

  function startGame() {
    const baseBlock: Block = { x: (W - STARTING_W) / 2, w: STARTING_W, y: H - BLOCK_H * 2 };
    stackRef.current = [baseBlock];
    movingRef.current = { x: -STARTING_W, dir: 1 };
    speedRef.current = BASE_SPEED;
    scoreRef.current = 0;
    comboRef.current = 0;
    setDisplayScore(0);
    setCombo(0);
    setNewRecord(false);
    setPhaseSync("playing");
  }

  // Main draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    function queueDraw() {
      if (loopQueuedRef.current) return;
      loopQueuedRef.current = true;
      rafRef.current = requestAnimationFrame(draw);
    }

    function draw() {
      loopQueuedRef.current = false;
      if (document.hidden) return;

      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = "#0A0A12";
      ctx.fillRect(0, 0, W, H);

      // Grid lines subtle
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 1;
      for (let y = 0; y < H; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const stack = stackRef.current;
      if (stack.length === 0) return;

      // Viewport scroll: if stack grows, shift view up
      const topBlock = stack[stack.length - 1];
      const viewOffsetY = Math.min(0, H * 0.35 - topBlock.y);

      // Draw stacked blocks
      stack.forEach((block, i) => {
        const color = BLOCK_COLORS[i % BLOCK_COLORS.length];
        ctx.fillStyle = color + "CC";
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.fillRect(block.x, block.y + viewOffsetY, block.w, BLOCK_H - 2);
        ctx.shadowBlur = 0;
      });

      // Draw moving block
      if (phaseRef.current === "playing") {
        const mover = movingRef.current;
        const blockW = stack[stack.length - 1].w;
        const movingY = topBlock.y - BLOCK_H + viewOffsetY;
        const color = BLOCK_COLORS[stack.length % BLOCK_COLORS.length];
        ctx.fillStyle = color + "BB";
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.fillRect(mover.x, movingY, blockW, BLOCK_H - 2);
        ctx.shadowBlur = 0;

        // Advance position
        mover.x += speedRef.current * mover.dir;
        const maxX = W;
        if (mover.x > maxX) { mover.x = maxX; mover.dir = -1; }
        if (mover.x + blockW < 0) { mover.x = -blockW; mover.dir = 1; }
      }

      queueDraw();
    }

    function onVisibilityChange() {
      if (!document.hidden) queueDraw();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    queueDraw();
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      loopQueuedRef.current = false;
    };
  }, []);

  function handleDrop(event?: React.PointerEvent<HTMLCanvasElement>) {
    event?.preventDefault();
    if (phaseRef.current === "playing") drop();
  }

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-3 flex w-full max-w-[460px] items-center justify-between font-mono text-xs text-muted">
        <span>
          Blocos <span className="font-bold text-ink">{displayScore}</span>
        </span>
        {combo > 1 && (
          <span className="rounded-full bg-amber/15 px-2 py-0.5 font-bold text-amber">
            Perfeito x{combo}!
          </span>
        )}
        <span>
          Recorde <span className="text-ink">{Math.max(bestScore, displayScore)}</span>
        </span>
      </div>

      <div className="relative w-full max-w-[460px]">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={handleDrop}
          role="button"
          tabIndex={0}
          aria-label="Área de jogo Torre de Blocos. Pressione espaço ou enter para soltar o bloco."
          className="aspect-[2/3] w-full cursor-pointer touch-none rounded-xl border border-white/10"
        />

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/85 p-6 text-center backdrop-blur-sm">
            <button
              type="button"
              onClick={startGame}
              className={`flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              <Play className="h-4 w-4" strokeWidth={2.5} />
              Iniciar torre
            </button>
            <p className="px-8 text-center font-mono text-[10px] uppercase tracking-wider text-muted">
              Clique, toque ou pressione Espaço para soltar
            </p>
          </div>
        )}

        {phase === "over" && (
          <div aria-live="polite" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            {newRecord && (
              <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="font-display text-2xl font-semibold text-ink">
              {displayScore} bloco{displayScore !== 1 ? "s" : ""}
            </p>
            <p className="font-mono text-sm text-muted">
              Recorde: {Math.max(bestScore, displayScore)}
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

      {phase === "playing" && (
        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
          Clique, toque ou pressione Espaço para soltar
        </p>
      )}
    </div>
  );
}
