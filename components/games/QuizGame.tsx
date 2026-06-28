"use client";

import { useEffect, useRef, useState } from "react";
import { Play, CheckCircle2, XCircle, Zap, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Accent } from "@/lib/games-data";
import { accentGlow } from "@/lib/accent";
import { QuizQuestion, shuffledQuestions } from "@/lib/quiz-questions";

const QUESTION_TIME = 15;   // seconds per question
const QUESTIONS_PER_ROUND = 8;

type Phase = "idle" | "playing" | "over";
type AnswerResult = { correct: boolean; answer: number; timeLeft: number };

export default function QuizGame({
  bestScore,
  accent,
  onGameOver,
}: {
  bestScore: number;
  accent: Accent;
  onGameOver: (score: number) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [results, setResults] = useState<AnswerResult[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const timeRef = useRef(QUESTION_TIME);
  const phaseRef = useRef<Phase>("idle");
  const answeredRef = useRef<number | null>(null);
  const handleAnswerRef = useRef<(option: number) => void>(() => {});

  function startGame() {
    const qs = shuffledQuestions(QUESTIONS_PER_ROUND);
    setQuestions(qs);
    setQIndex(0);
    setScore(0);
    setCombo(0);
    setAnswered(null);
    answeredRef.current = null;
    setResults([]);
    setPhase("playing");
    startTimer();
  }

  function startTimer() {
    clearInterval(timerRef.current);
    timeRef.current = QUESTION_TIME;
    setTimeLeft(QUESTION_TIME);
    armTimer();
  }

  function armTimer() {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      timeRef.current--;
      setTimeLeft(timeRef.current);
      if (timeRef.current <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = undefined;
        handleAnswerRef.current(-1); // time out = wrong
      }
    }, 1000);
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  function handleAnswer(option: number) {
    clearInterval(timerRef.current);
    if (answeredRef.current !== null) return;
    answeredRef.current = option;
    setAnswered(option);

    const q = questions[qIndex];
    const correct = option === q.correct;
    const speedBonus = correct ? Math.round(timeRef.current * 6) : 0;
    const nextCombo = correct ? combo + 1 : 0;
    const comboBonus = correct ? (nextCombo - 1) * 50 : 0;
    const gained = correct ? 100 + speedBonus + comboBonus : 0;
    const nextScore = score + gained;

    setCombo(nextCombo);
    setScore(nextScore);
    setResults((r) => [...r, { correct, answer: option, timeLeft: timeRef.current }]);

    setTimeout(() => {
      if (qIndex + 1 >= questions.length) {
        setPhase("over");
        onGameOver(nextScore);
      } else {
        setQIndex((i) => i + 1);
        setAnswered(null);
        answeredRef.current = null;
        startTimer();
      }
    }, 900);
  }

  useEffect(() => {
    phaseRef.current = phase;
    answeredRef.current = answered;
    handleAnswerRef.current = handleAnswer;
  });

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) {
        clearInterval(timerRef.current);
        timerRef.current = undefined;
        return;
      }

      if (phaseRef.current === "playing" && answeredRef.current === null && timeRef.current > 0) {
        armTimer();
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const q = questions[qIndex];
  const pct = (timeLeft / QUESTION_TIME) * 100;

  return (
    <div className="flex w-full flex-col items-center">
      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 py-8">
          <p className="font-mono text-sm text-muted">
            {QUESTIONS_PER_ROUND} perguntas · {QUESTION_TIME}s cada
          </p>
          <p className="flex items-center gap-2 font-mono text-sm text-muted">
            <Trophy className="h-4 w-4 text-amber" />
            Recorde <span className="text-ink">{bestScore > 0 ? bestScore.toLocaleString("pt-BR") : "—"}</span>
          </p>
          <button
            type="button"
            onClick={startGame}
            className={`flex items-center gap-2 rounded-full bg-violet px-6 py-3 font-body text-sm font-semibold text-ink ${accentGlow[accent]} transition hover:bg-violet/90`}
          >
            <Play className="h-4 w-4" strokeWidth={2.5} />
            Iniciar Quiz
          </button>
        </div>
      )}

      {phase === "playing" && q && (
        <div className="w-full max-w-xl" aria-live="polite">
          <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted">
            <span>{qIndex + 1}/{questions.length}</span>
            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px]">
              {q.category}
            </span>
            {combo > 1 && (
              <span className="flex items-center gap-1 text-amber">
                <Zap className="h-3 w-3" /> x{combo}
              </span>
            )}
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <motion.div
              className={`h-full rounded-full ${timeLeft <= 5 ? "bg-amber" : "bg-violet"}`}
              style={{ width: `${pct}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="mt-0.5 text-right font-mono text-[10px] text-muted">{timeLeft}s</p>

          <p className="mt-4 font-display text-base font-semibold leading-snug text-ink">
            {q.question}
          </p>

          <div className="mt-5 space-y-2">
            {q.options.map((opt, i) => {
              let style = "border-white/10 bg-panel text-ink hover:border-white/25";
              if (answered !== null) {
                if (i === q.correct) style = "border-cyan/60 bg-cyan/15 text-cyan";
                else if (i === answered && !q.correct) style = "border-amber/50 bg-amber/10 text-amber";
                else style = "border-white/5 bg-panel/50 text-muted/60";
              }

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAnswer(i)}
                  disabled={answered !== null}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 font-body text-sm transition ${style}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current font-mono text-[10px] font-bold">
                    {["A", "B", "C", "D"][i]}
                  </span>
                  {opt}
                  {answered !== null && i === q.correct && <CheckCircle2 className="ml-auto h-4 w-4 text-cyan" />}
                  {answered === i && i !== q.correct && <XCircle className="ml-auto h-4 w-4 text-amber" />}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-right font-mono text-xs text-muted">
            Pontos <span className="font-bold text-ink">{score.toLocaleString("pt-BR")}</span>
          </p>
        </div>
      )}

      {phase === "over" && (
        <div className="w-full max-w-xl" aria-live="polite">
          <div className="text-center">
            {score > bestScore && bestScore > 0 && (
              <span className="inline-block rounded-full bg-amber/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Novo recorde!
              </span>
            )}
            <p className="mt-2 font-display text-2xl font-semibold text-ink">
              {score.toLocaleString("pt-BR")} pontos
            </p>
            <p className="font-mono text-sm text-muted">
              {results.filter((r) => r.correct).length}/{results.length} acertos
            </p>
          </div>

          <div className="mt-6 space-y-2">
            {results.map((r, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 ${
                  r.correct ? "border-cyan/20 bg-cyan/5" : "border-white/8 bg-panel"
                }`}
              >
                {r.correct
                  ? <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan" />
                  : <XCircle className="h-4 w-4 shrink-0 text-muted" />}
                <p className="truncate font-body text-xs text-ink/80">
                  {questions[i]?.question}
                </p>
                {r.correct && (
                  <span className="ml-auto shrink-0 font-mono text-[10px] text-amber">
                    +{100 + r.timeLeft * 6}
                  </span>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="mt-6 w-full rounded-full bg-violet py-3 font-body text-sm font-semibold text-ink shadow-glow-violet transition hover:bg-violet/90"
          >
            Jogar de novo
          </button>
        </div>
      )}
    </div>
  );
}
