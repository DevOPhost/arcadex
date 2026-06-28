"use client";

import { useRef, useState } from "react";
import { Bot, Users, RotateCcw } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const N = 5; // dots per side → N×N grid of boxes

type HLines = boolean[][]; // [N][N-1]
type VLines = boolean[][]; // [N-1][N]
type Owner = 0 | 1 | null; // 0=player1/human, 1=player2/AI
type Mode = "ai" | "local";
type Phase = "idle" | "playing" | "over";

function emptyH(): HLines { return Array.from({ length: N }, () => Array(N - 1).fill(false)); }
function emptyV(): VLines { return Array.from({ length: N - 1 }, () => Array(N).fill(false)); }
function emptyBoxes(): Owner[][] { return Array.from({ length: N - 1 }, () => Array(N - 1).fill(null)); }

function countEdgesOfBox(h: HLines, v: VLines, r: number, c: number): number {
  return (
    (h[r][c] ? 1 : 0) +
    (h[r + 1][c] ? 1 : 0) +
    (v[r][c] ? 1 : 0) +
    (v[r][c + 1] ? 1 : 0)
  );
}

function completedBoxes(h: HLines, v: VLines, boxes: Owner[][], player: Owner): Owner[][] {
  const next = boxes.map(row => [...row]) as Owner[][];
  for (let r = 0; r < N - 1; r++) {
    for (let c = 0; c < N - 1; c++) {
      if (next[r][c] === null && countEdgesOfBox(h, v, r, c) === 4) {
        next[r][c] = player;
      }
    }
  }
  return next;
}

function boardFull(boxes: Owner[][]): boolean {
  return boxes.every(row => row.every(cell => cell !== null));
}

// AI: prefer moves that complete boxes; avoid giving chains
function aiMove(h: HLines, v: VLines): { type: "h" | "v"; r: number; c: number } | null {
  // 1. Find a box with 3 edges and complete it
  for (let r = 0; r < N - 1; r++) {
    for (let c = 0; c < N - 1; c++) {
      if (countEdgesOfBox(h, v, r, c) === 3) {
        if (!h[r][c]) return { type: "h", r, c };
        if (!h[r + 1][c]) return { type: "h", r: r + 1, c };
        if (!v[r][c]) return { type: "v", r, c };
        if (!v[r][c + 1]) return { type: "v", r, c: c + 1 };
      }
    }
  }
  // 2. Prefer edges that don't give 3-edge boxes to opponent
  const safe: { type: "h" | "v"; r: number; c: number }[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N - 1; c++) {
      if (!h[r][c]) {
        const gives3 = (r > 0 && countEdgesOfBox(h, v, r - 1, c) === 2) || (r < N - 1 && countEdgesOfBox(h, v, r, c) === 2);
        if (!gives3) safe.push({ type: "h", r, c });
      }
    }
  }
  for (let r = 0; r < N - 1; r++) {
    for (let c = 0; c < N; c++) {
      if (!v[r][c]) {
        const gives3 = (c > 0 && countEdgesOfBox(h, v, r, c - 1) === 2) || (c < N - 1 && countEdgesOfBox(h, v, r, c) === 2);
        if (!gives3) safe.push({ type: "v", r, c });
      }
    }
  }
  if (safe.length) return safe[Math.floor(Math.random() * safe.length)];
  // 3. Anything available
  for (let r = 0; r < N; r++) for (let c = 0; c < N - 1; c++) if (!h[r][c]) return { type: "h", r, c };
  for (let r = 0; r < N - 1; r++) for (let c = 0; c < N; c++) if (!v[r][c]) return { type: "v", r, c };
  return null;
}

export default function DotsBoxesGame({
  accent, onGameOver,
}: { accent: Accent; onGameOver: (s: number) => void }) {
  const [mode, setMode] = useState<Mode>("ai");
  const [phase, setPhase] = useState<Phase>("idle");
  const [h, setH] = useState<HLines>(emptyH());
  const [v, setV] = useState<VLines>(emptyV());
  const [boxes, setBoxes] = useState<Owner[][]>(emptyBoxes());
  const [turn, setTurn] = useState<0 | 1>(0); // 0=human/P1, 1=AI/P2
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const aiTimeout = useRef<ReturnType<typeof setTimeout>>();

  function start() {
    setH(emptyH()); setV(emptyV()); setBoxes(emptyBoxes());
    setTurn(0); setScores([0, 0]);
    setPhase("playing");
  }

  function applyMove(
    curH: HLines, curV: VLines, curBoxes: Owner[][], curScores: [number, number],
    type: "h" | "v", r: number, c: number, player: 0 | 1
  ) {
    const nh = curH.map(row => [...row]) as HLines;
    const nv = curV.map(row => [...row]) as VLines;
    if (type === "h") nh[r][c] = true; else nv[r][c] = true;

    const nb = completedBoxes(nh, nv, curBoxes, player);
    const gained = nb.flat().filter(o => o === player).length - curBoxes.flat().filter(o => o === player).length;
    const ns: [number, number] = [...curScores] as [number, number];
    ns[player] += gained;

    setH(nh); setV(nv); setBoxes(nb); setScores(ns);

    if (boardFull(nb)) {
      setPhase("over");
      onGameOver(ns[0] > ns[1] ? 1 : 0);
      return;
    }

    // If gained boxes, same player goes again; otherwise switch
    const nextTurn: 0 | 1 = gained > 0 ? player : (player === 0 ? 1 : 0);
    setTurn(nextTurn);

    if (mode === "ai" && nextTurn === 1) {
      aiTimeout.current = setTimeout(() => {
        const mv = aiMove(nh, nv);
        if (mv) applyMove(nh, nv, nb, ns, mv.type, mv.r, mv.c, 1);
      }, 400);
    }
  }

  function clickH(r: number, c: number) {
    if (phase !== "playing" || h[r][c]) return;
    if (mode === "ai" && turn === 1) return;
    applyMove(h, v, boxes, scores, "h", r, c, turn);
  }

  function clickV(r: number, c: number) {
    if (phase !== "playing" || v[r][c]) return;
    if (mode === "ai" && turn === 1) return;
    applyMove(h, v, boxes, scores, "v", r, c, turn);
  }

  const DOT = 8;
  const GAP = 44;

  const p1color = "#B14EFF";
  const p2color = "#29E6E0";

  function boxColor(owner: Owner) {
    if (owner === 0) return "#B14EFF22";
    if (owner === 1) return "#29E6E022";
    return "transparent";
  }

  const turnLabel = mode === "ai"
    ? (turn === 0 ? "Sua vez" : "A IA está pensando...")
    : (turn === 0 ? "Vez do Jogador 1 (violeta)" : "Vez do Jogador 2 (ciano)");

  return (
    <div className="flex flex-col items-center">
      {phase !== "idle" && (
        <div className="mb-4 flex w-full items-center justify-between font-mono text-xs text-muted">
          <span><span className="font-bold" style={{ color: p1color }}>{scores[0]}</span> · {mode === "ai" ? "você" : "P1"}</span>
          <span className="text-ink">{turnLabel}</span>
          <span>{mode === "ai" ? "IA" : "P2"} · <span className="font-bold" style={{ color: p2color }}>{scores[1]}</span></span>
        </div>
      )}

      <div className="relative">
        <svg
          width={DOT + GAP * (N - 1) + DOT}
          height={DOT + GAP * (N - 1) + DOT}
          className="overflow-visible"
        >
          {/* Boxes */}
          {boxes.map((row, r) => row.map((owner, c) => (
            <rect key={`b${r}${c}`} x={DOT / 2 + GAP * c + 2} y={DOT / 2 + GAP * r + 2}
              width={GAP - 4} height={GAP - 4} fill={boxColor(owner)} rx={3} />
          )))}

          {/* Horizontal lines */}
          {h.map((row, r) => row.map((drawn, c) => (
            <line key={`h${r}${c}`}
              x1={DOT / 2 + GAP * c + DOT / 2} y1={DOT / 2 + GAP * r}
              x2={DOT / 2 + GAP * (c + 1) - DOT / 2} y2={DOT / 2 + GAP * r}
              stroke={drawn ? "#B14EFF" : "rgba(255,255,255,0.08)"}
              strokeWidth={drawn ? 2.5 : 3}
              strokeLinecap="round"
              className={!drawn && phase === "playing" ? "cursor-pointer hover:stroke-violet/60" : ""}
              onClick={() => clickH(r, c)}
            />
          )))}

          {/* Vertical lines */}
          {v.map((row, r) => row.map((drawn, c) => (
            <line key={`v${r}${c}`}
              x1={DOT / 2 + GAP * c} y1={DOT / 2 + GAP * r + DOT / 2}
              x2={DOT / 2 + GAP * c} y2={DOT / 2 + GAP * (r + 1) - DOT / 2}
              stroke={drawn ? "#29E6E0" : "rgba(255,255,255,0.08)"}
              strokeWidth={drawn ? 2.5 : 3}
              strokeLinecap="round"
              className={!drawn && phase === "playing" ? "cursor-pointer hover:stroke-cyan/60" : ""}
              onClick={() => clickV(r, c)}
            />
          )))}

          {/* Dots */}
          {Array.from({ length: N }).map((_, r) =>
            Array.from({ length: N }).map((__, c) => (
              <circle key={`d${r}${c}`}
                cx={DOT / 2 + GAP * c} cy={DOT / 2 + GAP * r}
                r={DOT / 2} fill="#F5F3FB" />
            ))
          )}
        </svg>

        {phase === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-void/90 backdrop-blur-sm">
            <div className="flex gap-2">
              {(["ai", "local"] as Mode[]).map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${mode === m ? "border-violet bg-violet/15 text-ink" : "border-white/15 text-muted"}`}>
                  {m === "ai" ? <><Bot className="h-3.5 w-3.5" /> Vs. IA</> : <><Users className="h-3.5 w-3.5" /> 1x1 local</>}
                </button>
              ))}
            </div>
            <button onClick={start} className={`rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}>
              Iniciar partida
            </button>
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            <p className="font-display text-xl font-semibold text-ink">
              {scores[0] > scores[1]
                ? mode === "ai" ? "Você venceu!" : "Jogador 1 venceu!"
                : scores[1] > scores[0]
                ? mode === "ai" ? "A IA venceu" : "Jogador 2 venceu!"
                : "Empate!"}
            </p>
            <p className="font-mono text-sm text-muted">{scores[0]} × {scores[1]}</p>
            <button onClick={start} className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90">
              <RotateCcw className="h-3.5 w-3.5" /> Jogar novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
