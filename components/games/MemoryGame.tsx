"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";

const EMOJI_SETS = ["🎮🏆🎯🎪🎨🎭🎬🎸", "🐶🐱🐭🐹🐰🦊🐻🐼", "🍕🍔🍟🌮🌯🥪🍜🍣"];

type Difficulty = "Fácil" | "Médio" | "Difícil";

const DIFFICULTY_CONFIG: Record<Difficulty, { pairs: number; label: string }> = {
  Fácil: { pairs: 6, label: "6 pares" },
  Médio: { pairs: 8, label: "8 pares" },
  Difícil: { pairs: 12, label: "12 pares" },
};

type Card = { id: number; emoji: string; matched: boolean };
type Phase = "idle" | "playing" | "over";

function buildDeck(pairs: number, emojiSet: string): Card[] {
  const emojis = [...emojiSet].slice(0, pairs);
  const cards: Card[] = [];
  let id = 0;
  for (const emoji of emojis) {
    cards.push({ id: id++, emoji, matched: false });
    cards.push({ id: id++, emoji, matched: false });
  }
  // Fisher-Yates shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function starRating(moves: number, pairs: number): number {
  const ratio = moves / pairs;
  if (ratio <= 1.5) return 3;
  if (ratio <= 2.2) return 2;
  return 1;
}

export default function MemoryGame({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [difficulty, setDifficulty] = useState<Difficulty>("Médio");
  const [emojiSetIdx, setEmojiSetIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const lockRef = useRef(false);

  function startGame() {
    const cfg = DIFFICULTY_CONFIG[difficulty];
    setCards(buildDeck(cfg.pairs, EMOJI_SETS[emojiSetIdx]));
    setFlipped([]);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setStars(0);
    lockRef.current = false;
    setPhase("playing");
  }

  function flipCard(id: number) {
    if (lockRef.current || phase !== "playing") return;
    if (cards[id].matched || flipped.includes(id)) return;

    const next = [...flipped, id];
    setFlipped(next);

    if (next.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = next;

    if (cards[a].emoji === cards[b].emoji) {
      // Match
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const gained = 100 + nextCombo * 25;
      const nextScore = score + gained;
      setScore(nextScore);

      const nextCards = cards.map((c, i) =>
        i === a || i === b ? { ...c, matched: true } : c
      );
      setCards(nextCards);
      setFlipped([]);

      if (nextCards.every((c) => c.matched)) {
        const cfg = DIFFICULTY_CONFIG[difficulty];
        const rating = starRating(moves + 1, cfg.pairs);
        setStars(rating);
        setPhase("over");
        onGameOver(nextScore);
      }
    } else {
      // No match
      setCombo(0);
      lockRef.current = true;
      setTimeout(() => {
        setFlipped([]);
        lockRef.current = false;
      }, 900);
    }
  }

  const cfg = DIFFICULTY_CONFIG[difficulty];
  const cols = difficulty === "Fácil" ? 4 : difficulty === "Médio" ? 4 : 6;

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "playing" && (
        <div className="mb-4 flex w-full items-center justify-between font-mono text-xs text-muted">
          <span>Jogadas <span className="text-ink font-bold">{moves}</span></span>
          {combo > 1 && (
            <span className="rounded-full bg-amber/15 px-2 py-0.5 text-amber font-bold">
              Combo x{combo}!
            </span>
          )}
          <span>Pontos <span className="text-ink font-bold">{score}</span></span>
        </div>
      )}

      <div className="relative w-full max-w-[560px]">
        {phase === "idle" && (
          <div className="flex flex-col items-center gap-5 py-4">
            <div className="flex gap-2">
              {(["Fácil", "Médio", "Difícil"] as Difficulty[]).map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`rounded-full border px-3 py-1.5 font-body text-xs font-medium transition ${
                    difficulty === d
                      ? "border-violet bg-violet/15 text-ink"
                      : "border-white/15 text-muted"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {EMOJI_SETS.map((set, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setEmojiSetIdx(i)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-xs transition ${
                    emojiSetIdx === i
                      ? "border-cyan bg-cyan/15 text-ink"
                      : "border-white/15 text-muted"
                  }`}
                >
                  {[...set][0]}
                </button>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              {cfg.label} · tema {emojiSetIdx + 1}
            </p>
            <button
              type="button"
              onClick={startGame}
              className={`flex items-center gap-2 rounded-full bg-violet px-6 py-2.5 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
            >
              <Play className="h-4 w-4" strokeWidth={2.5} />
              Iniciar
            </button>
          </div>
        )}

        {phase !== "idle" && (
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            <AnimatePresence>
              {cards.map((card, i) => {
                const isFlipped = flipped.includes(i) || card.matched;
                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    onClick={() => flipCard(i)}
                    className={`flex aspect-square items-center justify-center rounded-xl border text-2xl transition sm:text-3xl ${
                      card.matched
                        ? "border-cyan/30 bg-cyan/10"
                        : isFlipped
                        ? "border-violet/30 bg-violet/10"
                        : "border-white/8 bg-panel hover:border-white/20"
                    }`}
                    animate={{ rotateY: isFlipped ? 0 : 180 }}
                    transition={{ duration: 0.25 }}
                  >
                    {isFlipped ? card.emoji : ""}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {phase === "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-void/90 px-6 text-center backdrop-blur-sm">
            <div className="flex gap-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-7 w-7 ${s <= stars ? "fill-amber text-amber" : "text-white/20"}`}
                />
              ))}
            </div>
            {score > bestScore && (
              <span className="rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="font-display text-xl font-semibold text-ink">{score} pontos</p>
            <p className="font-mono text-sm text-muted">{moves} jogadas</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={startGame}
                className="flex items-center gap-2 rounded-full bg-violet px-5 py-2 font-body text-xs font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Jogar de novo
              </button>
              <button
                type="button"
                onClick={() => setPhase("idle")}
                className="rounded-full border border-white/15 px-5 py-2 font-body text-xs font-medium text-ink transition hover:border-white/30"
              >
                Mudar dificuldade
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
