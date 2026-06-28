"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Zap, RotateCcw, Timer } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const ROUNDS = 5;
const MIN_DELAY_MS = 1500;
const MAX_DELAY_MS = 4000;
const FALSE_START_PENALTY = 500;

type TargetPhase = "idle" | "waiting" | "ready" | "round-result" | "over";

const COLORS = [
  "bg-cyan shadow-glow-cyan",
  "bg-violet shadow-glow-violet",
  "bg-amber shadow-glow-amber",
];

function ratingLabel(avg: number): string {
  if (avg < 200) return "Imbatível ⚡";
  if (avg < 280) return "Excelente";
  if (avg < 360) return "Bom";
  if (avg < 480) return "Médio";
  return "Continue treinando";
}

export default function ReflexArenaGame({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [phase, setPhase] = useState<TargetPhase>("idle");
  const [round, setRound] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [falseStart, setFalseStart] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const [targetPos, setTargetPos] = useState({ top: 40, left: 40 });

  const readyAt = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const startRound = useCallback((roundNum: number) => {
    setPhase("waiting");
    setLastMs(null);
    setFalseStart(false);
    setColorIdx(Math.floor(Math.random() * COLORS.length));
    setTargetPos({
      top: 10 + Math.random() * 70,
      left: 10 + Math.random() * 70,
    });

    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    timeoutRef.current = setTimeout(() => {
      readyAt.current = performance.now();
      setPhase("ready");
    }, delay);
  }, []);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) {
        clearTimeout(timeoutRef.current);
      } else if (phase === "waiting") {
        startRound(round);
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [phase, round, startRound]);

  function startGame() {
    setTimes([]);
    setRound(0);
    setLastMs(null);
    startRound(0);
  }

  function handleAreaClick() {
    if (phase === "waiting") {
      // False start
      clearTimeout(timeoutRef.current);
      setFalseStart(true);
      setPhase("round-result");
      setLastMs(FALSE_START_PENALTY);
    } else if (phase === "ready") {
      const ms = Math.round(performance.now() - readyAt.current);
      setLastMs(ms);
      const nextTimes = [...times, ms];
      setTimes(nextTimes);
      setPhase("round-result");

      if (nextTimes.length >= ROUNDS) {
        const avg = Math.round(nextTimes.reduce((a, b) => a + b, 0) / nextTimes.length);
        setRound(nextTimes.length);
        setTimeout(() => {
          setPhase("over");
          onGameOver(avg);
        }, 900);
      }
    }
  }

  function nextRound() {
    const nextR = round + 1;
    setRound(nextR);
    startRound(nextR);
  }

  const avg =
    times.length > 0
      ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
      : null;

  const isNewRecord = avg !== null && bestScore > 0 && avg < bestScore;

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-8">
          <div className="text-center font-mono text-sm text-muted">
            <p>{ROUNDS} rodadas · clique assim que o alvo aparecer</p>
            {bestScore > 0 && (
              <p className="mt-1">
                Recorde <span className="font-bold text-ink">{bestScore} ms</span>
              </p>
            )}
          </div>
          <button
            onClick={startGame}
            className={`flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
          >
            <Play className="h-4 w-4" strokeWidth={2.5} />
            Iniciar
          </button>
        </div>
      )}

      {(phase === "waiting" || phase === "ready" || phase === "round-result") && (
        <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
          {/* HUD */}
          <div className="flex w-full items-center justify-between font-mono text-xs text-muted">
            <span>Rodada <span className="text-ink font-bold">{round + 1}</span>/{ROUNDS}</span>
            {avg !== null && (
              <span className="flex items-center gap-1">
                <Timer className="h-3 w-3" /> {avg} ms médio
              </span>
            )}
          </div>

          {/* Arena */}
          <div
            className="relative h-64 w-full cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-void sm:h-80"
            onClick={handleAreaClick}
            aria-live="polite"
          >
            <p className="absolute inset-0 flex items-center justify-center font-mono text-xs text-muted/60 select-none">
              {phase === "waiting" && "Aguarde…"}
              {phase === "ready" && "CLIQUE!"}
              {phase === "round-result" && (
                <span className={falseStart ? "text-amber" : "text-cyan"}>
                  {falseStart ? `Antecipou! +${FALSE_START_PENALTY}ms` : `${lastMs} ms`}
                </span>
              )}
            </p>

            {phase === "ready" && (
              <button
                type="button"
                aria-label="Alvo ativo do Reflex Arena"
                className={`absolute h-14 w-14 rounded-full transition-transform active:scale-95 ${COLORS[colorIdx]}`}
                style={{ top: `${targetPos.top}%`, left: `${targetPos.left}%`, transform: "translate(-50%,-50%)" }}
                onClick={(e) => { e.stopPropagation(); handleAreaClick(); }}
              />
            )}
          </div>

          {/* Times row */}
          <div className="flex gap-2">
            {Array.from({ length: ROUNDS }).map((_, i) => (
              <div
                key={i}
                className={`flex h-9 w-14 items-center justify-center rounded-lg border font-mono text-[10px] ${
                  i < times.length
                    ? "border-cyan/30 bg-cyan/10 text-cyan"
                    : i === times.length
                    ? "border-violet/40 bg-violet/10 text-violet"
                    : "border-white/8 bg-panel text-muted/40"
                }`}
              >
                {i < times.length ? `${times[i]}` : i === times.length ? "…" : "—"}
              </div>
            ))}
          </div>

          {phase === "round-result" && times.length < ROUNDS && (
            <button
              onClick={nextRound}
              className="rounded-full border border-white/15 px-5 py-2 font-body text-xs font-medium text-ink transition hover:border-white/30"
            >
              Próxima rodada →
            </button>
          )}
        </div>
      )}

      {phase === "over" && avg !== null && (
        <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
          {isNewRecord && (
            <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
              Novo recorde!
            </span>
          )}
          <p className="font-display text-3xl font-semibold text-ink">{avg} ms</p>
          <p className="font-mono text-sm text-muted">{ratingLabel(avg)}</p>

          <div className="flex w-full flex-col gap-1.5">
            {times.map((t, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border border-white/8 bg-panel px-4 py-2"
              >
                <span className="font-mono text-xs text-muted">Rodada {i + 1}</span>
                <span className={`font-mono text-sm font-bold ${t < 280 ? "text-cyan" : t < 400 ? "text-amber" : "text-muted"}`}>
                  {t} ms
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={startGame}
              className="flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
            >
              <RotateCcw className="h-4 w-4" />
              Tentar de novo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
