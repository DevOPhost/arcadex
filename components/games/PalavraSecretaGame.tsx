"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Zap } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";
import {
  wordOfTheDay,
  evaluateGuess,
  isAcceptableWord,
  LetterState,
} from "@/lib/palavra-secreta-words";

const MAX_GUESSES = 6;
const STREAK_KEY = "arcadex:palavra-secreta-x:streak";
const CELL_STATE: Record<LetterState, string> = {
  correct: "bg-cyan/30 border-cyan/60 text-ink",
  present: "bg-amber/25 border-amber/50 text-ink",
  absent: "bg-white/5 border-white/10 text-muted",
  empty: "bg-panel border-white/10 text-ink",
};

type RowState = { guess: string; states: LetterState[] };
type Phase = "idle" | "playing" | "won" | "lost";

const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

export default function PalavraSecretaGame({
  accent,
  onGameOver,
}: {
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [target] = useState(() => wordOfTheDay());
  const [rows, setRows] = useState<RowState[]>([]);
  const [current, setCurrent] = useState("");
  const [error, setError] = useState("");
  const [streak, setStreak] = useState(0);
  const phaseRef = useRef<Phase>("idle");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STREAK_KEY);
      if (raw) setStreak(Number(raw));
    } catch {
      // ignore
    }
  }, []);

  function saveStreak(n: number) {
    setStreak(n);
    try {
      window.localStorage.setItem(STREAK_KEY, String(n));
    } catch {
      // ignore
    }
  }

  function handleKey(letter: string) {
    if (phaseRef.current !== "playing") return;
    setError("");
    if (letter === "ENTER") return submitGuess();
    if (letter === "BACKSPACE") return setCurrent((c) => c.slice(0, -1));
    if (current.length < 5) setCurrent((c) => (c + letter).toUpperCase());
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Enter") return handleKey("ENTER");
      if (e.key === "Backspace") return handleKey("BACKSPACE");
      if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, current]);

  function submitGuess() {
    if (current.length !== 5) return setError("Complete as 5 letras.");
    if (!isAcceptableWord(current)) return setError("Palavra não reconhecida.");

    const states = evaluateGuess(current, target);
    const newRows = [...rows, { guess: current, states }];
    setRows(newRows);
    setCurrent("");

    if (current === target) {
      setPhase("won");
      const next = streak + 1;
      saveStreak(next);
      onGameOver(next);
    } else if (newRows.length >= MAX_GUESSES) {
      setPhase("lost");
      saveStreak(0);
      onGameOver(0);
    }
  }

  // Compute which letters are already known
  const knownStates: Record<string, LetterState> = {};
  rows.forEach(({ guess, states }) => {
    states.forEach((state, i) => {
      const letter = guess[i];
      const prev = knownStates[letter];
      if (!prev || (prev === "absent" && state !== "absent") || state === "correct") {
        knownStates[letter] = state;
      }
    });
  });

  const today = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Palavra do dia · {today}
          </p>
          <p className="flex items-center gap-2 font-mono text-sm text-muted">
            <Zap className="h-3.5 w-3.5 text-amber" />
            Sequência atual: <span className="font-bold text-ink">{streak}</span>
          </p>
          <button
            type="button"
            onClick={() => setPhase("playing")}
            className={`flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
          >
            <Play className="h-4 w-4" strokeWidth={2.5} />
            Começar
          </button>
        </div>
      )}

      {phase !== "idle" && (
        <div className="flex w-full max-w-md flex-col items-center gap-4">
          {/* Grid */}
          <div className="grid grid-rows-6 gap-1.5">
            {Array.from({ length: MAX_GUESSES }).map((_, rowIdx) => {
              const committed = rows[rowIdx];
              const isCurrent = rowIdx === rows.length && phase === "playing";
              const cells = committed
                ? committed.guess.split("")
                : isCurrent
                ? current.padEnd(5, " ").split("")
                : Array(5).fill(" ");
              const states: LetterState[] = committed
                ? committed.states
                : Array(5).fill("empty");

              return (
                <div key={rowIdx} className="flex gap-1.5">
                  {cells.map((letter, colIdx) => (
                    <div
                      key={colIdx}
                      className={`flex h-12 w-12 items-center justify-center rounded-lg border font-mono text-lg font-bold uppercase transition sm:h-14 sm:w-14 sm:text-xl ${CELL_STATE[states[colIdx]]}`}
                    >
                      {letter.trim()}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {error && <p className="font-body text-xs text-amber">{error}</p>}

          {/* Keyboard */}
          {(phase === "playing") && (
            <div className="mt-2 space-y-1.5">
              {KEYBOARD_ROWS.map((row, ri) => (
                <div key={ri} className="flex justify-center gap-1">
                  {row.split("").map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => handleKey(letter)}
                      className={`flex h-10 w-8 items-center justify-center rounded-md font-mono text-xs font-bold transition ${
                        knownStates[letter] === "correct"
                          ? "bg-cyan/25 text-cyan"
                          : knownStates[letter] === "present"
                          ? "bg-amber/25 text-amber"
                          : knownStates[letter] === "absent"
                          ? "bg-white/5 text-muted/50"
                          : "bg-panel text-ink hover:bg-white/10"
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ))}
              <div className="flex justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleKey("BACKSPACE")}
                  className="flex h-10 w-20 items-center justify-center rounded-md bg-panel font-mono text-xs font-bold text-ink transition hover:bg-white/10"
                >
                  Apagar
                </button>
                <button
                  type="button"
                  onClick={() => handleKey("ENTER")}
                  className="flex h-10 w-16 items-center justify-center rounded-md bg-violet font-mono text-xs font-bold text-ink shadow-glow-violet transition hover:bg-violet/90"
                >
                  ENTER
                </button>
              </div>
            </div>
          )}

          {(phase === "won" || phase === "lost") && (
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                {phase === "won" ? `Acertou em ${rows.length} tentativa${rows.length !== 1 ? "s" : ""}!` : `A palavra era ${target}`}
              </p>
              {phase === "won" && (
                <p className="font-mono text-sm text-muted">
                  Sequência: <span className="font-bold text-amber">{streak}</span>
                </p>
              )}
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Volte amanhã para a próxima palavra
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
