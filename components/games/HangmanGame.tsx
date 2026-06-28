"use client";

import { useState } from "react";
import { RotateCcw, Zap } from "lucide-react";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";
import { wordCategories, randomWord, WordCategory } from "@/lib/hangman-words";

const MAX_WRONG = 6;
const KEYBOARD_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

type Phase = "idle" | "playing" | "won" | "lost";

export default function HangmanGame({
  accent,
  onGameOver,
}: {
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [category, setCategory] = useState<WordCategory | null>(null);
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [streak, setStreak] = useState(0);

  function startGame(cat: WordCategory) {
    setCategory(cat);
    setWord(randomWord(cat));
    setGuessed(new Set());
    setPhase("playing");
  }

  function backToCategories() {
    setPhase("idle");
  }

  const wrongCount = [...guessed].filter((l) => !word.includes(l)).length;

  function guess(letter: string) {
    if (phase !== "playing" || guessed.has(letter)) return;
    const nextGuessed = new Set(guessed).add(letter);
    setGuessed(nextGuessed);

    const won = word.split("").every((l) => nextGuessed.has(l));
    const wrong = [...nextGuessed].filter((l) => !word.includes(l)).length;

    if (won) {
      setPhase("won");
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      onGameOver(nextStreak);
    } else if (wrong >= MAX_WRONG) {
      setPhase("lost");
      setStreak(0);
      onGameOver(0);
    }
  }

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Escolha uma categoria
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {wordCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => startGame(c)}
                className={`rounded-full border border-white/15 px-4 py-2 font-body text-sm font-medium text-ink transition hover:border-violet/50 hover:text-violet ${accentGlow[accent]}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase !== "idle" && category && (
        <div className="w-full max-w-xl">
          <div className="flex items-center justify-between font-mono text-xs text-muted">
            <span>{category.label}</span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-3 w-3 text-amber" /> Sequência {streak}
            </span>
          </div>

          <div className="mt-2 flex justify-center gap-1.5">
            {Array.from({ length: MAX_WRONG }).map((_, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full ${i < MAX_WRONG - wrongCount ? "bg-cyan" : "bg-white/10"}`}
              />
            ))}
          </div>

          <p className="mt-6 flex flex-wrap justify-center gap-2 font-mono text-2xl font-bold tracking-widest text-ink">
            {word.split("").map((letter, i) => (
              <span
                key={i}
                className="flex h-10 w-7 items-center justify-center border-b-2 border-white/20"
              >
                {guessed.has(letter) || phase === "lost" ? letter : ""}
              </span>
            ))}
          </p>

          <div className="mt-8 space-y-1.5">
            {KEYBOARD_ROWS.map((row, ri) => (
              <div key={ri} className="flex justify-center gap-1.5">
                {row.split("").map((letter) => {
                  const used = guessed.has(letter);
                  const correct = used && word.includes(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => guess(letter)}
                      disabled={used || phase !== "playing"}
                      className={`flex h-9 w-7 items-center justify-center rounded-md font-mono text-xs font-bold transition sm:h-10 sm:w-8 ${
                        !used
                          ? "bg-panel text-ink hover:bg-white/10"
                          : correct
                          ? "bg-cyan/20 text-cyan"
                          : "bg-white/5 text-muted/50"
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {(phase === "won" || phase === "lost") && (
            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              <p className="font-display text-lg font-semibold text-ink">
                {phase === "won" ? "Você acertou!" : `A palavra era ${word}`}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startGame(category)}
                  className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Jogar de novo
                </button>
                <button
                  type="button"
                  onClick={backToCategories}
                  className="rounded-full border border-white/15 px-5 py-2 font-body text-xs font-medium text-ink transition hover:border-white/30"
                >
                  Trocar categoria
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
