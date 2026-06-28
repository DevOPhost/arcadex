"use client";

import { useCallback, useRef, type ComponentType } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Clock, Trophy, Users, Zap } from "lucide-react";
import { formatRecordValue, games, getRecordConfig } from "@/lib/games-data";
import { accentText, accentSoftBg } from "@/lib/accent";
import { useLocalRecord } from "@/lib/useLocalRecord";
import GameLibraryCard from "./GameLibraryCard";
import GameCoverArt from "./GameCoverArt";
import GameShell from "./GameShell";

function GameLoading() {
  return (
    <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-4 rounded-2xl border border-white/8 bg-void/70">
      <div className="grid grid-cols-3 gap-1.5">
        {[...Array(9)].map((_, index) => (
          <span
            key={index}
            className="h-4 w-4 rounded-md bg-cyan/30"
            style={{ animationDelay: `${index * 80}ms` }}
          />
        ))}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        Preparando a mesa
      </p>
    </div>
  );
}

const gameComponents = {
  "snake-neon": dynamic(() => import("./games/SnakeNeonGame"), { loading: () => <GameLoading /> }),
  "jogo-da-velha-x": dynamic(() => import("./games/TicTacToeGame"), { loading: () => <GameLoading /> }),
  "2048-evolution": dynamic(() => import("./games/Game2048"), { loading: () => <GameLoading /> }),
  "campo-minado-cyber": dynamic(() => import("./games/MinesweeperGame"), { loading: () => <GameLoading /> }),
  "lig4-turbo": dynamic(() => import("./games/Connect4Game"), { loading: () => <GameLoading /> }),
  "forca-challenge": dynamic(() => import("./games/HangmanGame"), { loading: () => <GameLoading /> }),
  "memoria-quest": dynamic(() => import("./games/MemoryGame"), { loading: () => <GameLoading /> }),
  "quiz-battle": dynamic(() => import("./games/QuizGame"), { loading: () => <GameLoading /> }),
  "palavra-secreta-x": dynamic(() => import("./games/PalavraSecretaGame"), { loading: () => <GameLoading /> }),
  "reflex-arena": dynamic(() => import("./games/ReflexArenaGame"), { loading: () => <GameLoading /> }),
  "torre-de-blocos": dynamic(() => import("./games/TowerGame"), { loading: () => <GameLoading /> }),
  "caca-palavras-rush": dynamic(() => import("./games/WordSearchGame"), { loading: () => <GameLoading /> }),
  "resta-um-journey": dynamic(() => import("./games/PegSolitaireGame"), { loading: () => <GameLoading /> }),
  "labirinto-diario": dynamic(() => import("./games/MazeGame"), { loading: () => <GameLoading /> }),
  "batalha-naval-radar": dynamic(() => import("./games/NavalBattleGame"), { loading: () => <GameLoading /> }),
  "pontinhos-arena": dynamic(() => import("./games/DotsBoxesGame"), { loading: () => <GameLoading /> }),
  "dama-elite": dynamic(() => import("./games/CheckersGame"), { loading: () => <GameLoading /> }),
  "xadrez-rapido": dynamic(() => import("./games/ChessPuzzleGame"), { loading: () => <GameLoading /> }),
} as const;

export default function GameDetailView({ gameId }: { gameId: string }) {
  const game = games.find((candidate) => candidate.id === gameId);
  const recordConfig = getRecordConfig(gameId);
  const { record, submitScore } = useLocalRecord(gameId, recordConfig.recordMode);
  const attemptRef = useRef({ startedAt: Date.now(), clientEventCount: 0 });

  const trackClientEvent = useCallback(() => {
    attemptRef.current.clientEventCount += 1;
  }, []);

  const handleGameOver = useCallback((score: number, updateBest: boolean = true) => {
    const completedAt = Date.now();
    const durationMs = Math.max(1, completedAt - attemptRef.current.startedAt);
    const next = submitScore(score, updateBest, {
      durationMs,
      metadata: {
        clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown",
        clientEventCount: attemptRef.current.clientEventCount,
        visibilityState: document.visibilityState,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
      },
    });

    attemptRef.current = { startedAt: completedAt, clientEventCount: 0 };
    return next;
  }, [submitScore]);

  if (!game) return null;

  const related = games.filter((candidate) => candidate.category === game.category && candidate.id !== game.id).slice(0, 3);
  const GameComponent = gameComponents[game.id as keyof typeof gameComponents] as ComponentType<any> | undefined;
  const bestValue = record?.hasRecord ? record.best : 0;
  const formattedRecord = record?.hasRecord ? formatRecordValue(game.id, record.best) : "Sem recorde";
  const Icon = game.icon;

  const stats = [
    { label: "Recorde", value: formattedRecord, icon: Trophy },
    { label: "Partidas", value: record ? record.matches.toLocaleString("pt-BR") : "0", icon: Zap },
    { label: "Tempo medio", value: game.avgTime, icon: Clock },
    { label: "Modo", value: game.players, icon: Users },
  ];

  return (
    <div>
      <Link
        href="/jogos"
        className="mb-6 inline-flex items-center gap-2 font-body text-sm font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Biblioteca
      </Link>

      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="grid gap-5 lg:grid-cols-[1fr_0.42fr]"
      >
        <div className="rounded-3xl border border-white/8 bg-panel p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accentSoftBg[game.accent]}`}>
              <Icon className={`h-5 w-5 ${accentText[game.accent]}`} />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              {game.category}
            </span>
            {game.badge && (
              <span className={`rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${accentText[game.accent]}`}>
                {game.badge}
              </span>
            )}
          </div>

          <h1 className="mt-4 font-display text-4xl font-semibold text-ink sm:text-5xl">
            {game.name}
          </h1>
          <p className="mt-3 max-w-3xl font-body text-base leading-relaxed text-muted">
            {game.description}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
                <stat.icon className="h-4 w-4 text-cyan" />
                <p className="mt-2 truncate font-display text-base font-semibold text-ink">{stat.value}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <GameCoverArt game={game} variant="card" showTitle className="min-h-[220px] lg:min-h-full" />
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="mt-6"
      >
        <GameShell game={game} recordLabel={recordConfig.recordLabel} recordValue={formattedRecord}>
          <div onPointerDownCapture={trackClientEvent} onKeyDownCapture={trackClientEvent}>
            {GameComponent ? (
              <GameComponent
                bestScore={bestValue}
                bestTime={bestValue}
                accent={game.accent}
                onGameOver={handleGameOver}
              />
            ) : (
              <div className="rounded-2xl border border-white/8 bg-panel p-8 text-center font-body text-sm text-muted">
                Este jogo está sendo preparado.
              </div>
            )}
          </div>
        </GameShell>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
        className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.38fr]"
      >
        <div className="rounded-3xl border border-white/8 bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
            Como jogar
          </p>
          <ol className="mt-5 grid gap-4 md:grid-cols-2">
            {game.howTo.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${accentSoftBg[game.accent]} font-mono text-xs font-bold ${accentText[game.accent]}`}>
                  {index + 1}
                </span>
                <span className="font-body text-sm leading-relaxed text-ink/90">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl border border-white/8 bg-panel p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Recorde da mesa</p>
          <p className="mt-2 font-display text-2xl font-semibold text-ink">{formattedRecord}</p>
          <p className="mt-1 font-body text-sm text-muted">{recordConfig.recordLabel}</p>
        </div>
      </motion.section>

      {related.length > 0 && (
        <div className="mt-16">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">
            Mais jogos de {game.category}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedGame, index) => (
              <GameLibraryCard key={relatedGame.id} game={relatedGame} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
