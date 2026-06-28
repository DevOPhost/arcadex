"use client";

import { useEffect, useMemo, useState } from "react";
import { Crown, Flame, Loader2, Zap } from "lucide-react";
import Avatar from "./Avatar";
import { gameScoreFor, RankingTab, RankingPlayer, sortedRanking } from "@/lib/ranking-data";
import { formatRecordValue, games, getRecordConfig } from "@/lib/games-data";
import { useLocalRecord } from "@/lib/useLocalRecord";

const TABS: { id: RankingTab; label: string }[] = [
  { id: "geral", label: "Geral" },
  { id: "semanal", label: "Semanal" },
  { id: "mensal", label: "Mensal" },
  { id: "porJogo", label: "Por jogo" },
  { id: "vitorias", label: "Vitórias" },
  { id: "sequencia", label: "Sequência" },
];

const medalColor = ["text-amber", "text-ink/70", "text-amber/50"];
const realGradients = ["from-cyan to-violet", "from-violet to-cyan", "from-amber to-violet", "from-cyan to-amber"];

type RealRankingEntry = {
  rankPosition: number;
  userId: string;
  displayName: string;
  username: string;
  level: number;
  score: number;
  wins: number;
  gameId: string | null;
  recordUnit: string;
  updatedAt: string;
};

type RankingPayload = {
  mode: "server" | "empty";
  tab: RankingTab;
  gameId?: string;
  rows: RealRankingEntry[];
};

type Row = {
  key: string;
  name: string;
  avatarGradient: string;
  level: number;
  score: number;
  winStreak: number;
  isCurrentUser?: boolean;
  isReal: boolean;
};

function cacheKey(tab: RankingTab, gameId: string) {
  return tab === "porJogo" ? `${tab}:${gameId}` : tab;
}

function mockRow(player: RankingPlayer, score: number, isReal = false): Row {
  return {
    key: player.name,
    name: player.name,
    avatarGradient: player.avatarGradient,
    level: player.level,
    score,
    winStreak: player.winStreak,
    isCurrentUser: player.isCurrentUser,
    isReal,
  };
}

function realRows(entries: RealRankingEntry[]): Row[] {
  return entries.map((entry, index) => ({
    key: entry.userId,
    name: entry.displayName,
    avatarGradient: realGradients[index % realGradients.length],
    level: entry.level,
    score: entry.score,
    winStreak: entry.recordUnit === "streak" ? entry.score : 0,
    isReal: true,
  }));
}

export default function RankingTable() {
  const [tab, setTab] = useState<RankingTab>("geral");
  const [gameId, setGameId] = useState(games[0].id);
  const [rankings, setRankings] = useState<Record<string, RealRankingEntry[]>>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const recordConfig = getRecordConfig(gameId);
  const { record: myRecord } = useLocalRecord(gameId, recordConfig.recordMode);

  const activeKey = cacheKey(tab, gameId);
  const onlineRows = useMemo(() => rankings[activeKey] ?? [], [activeKey, rankings]);

  useEffect(() => {
    const key = cacheKey(tab, gameId);
    if (rankings[key]) return;

    const controller = new AbortController();
    const params = new URLSearchParams({ tab, limit: "20" });
    if (tab === "porJogo") params.set("gameId", gameId);

    setLoadingKey(key);
    setError("");

    fetch(`/api/rankings?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json() as RankingPayload | { error?: string };
        if (!response.ok) {
          const message = "error" in payload ? payload.error : null;
          throw new Error(message ?? "Não foi possível carregar o ranking.");
        }
        return payload as RankingPayload;
      })
      .then((payload) => {
        setRankings((current) => ({ ...current, [key]: payload.rows ?? [] }));
      })
      .catch((caught) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : "Não foi possível carregar o ranking.");
        setRankings((current) => ({ ...current, [key]: [] }));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingKey((current) => (current === key ? null : current));
      });

    return () => controller.abort();
  }, [gameId, rankings, tab]);

  const rows: Row[] = useMemo(() => {
    if (onlineRows.length) return realRows(onlineRows);

    if (tab === "porJogo") {
      const list = sortedRanking("geral").map((player) => {
        const usingReal = player.isCurrentUser && myRecord?.hasRecord;
        const score = usingReal ? myRecord!.best : gameScoreFor(player.name, gameId);
        return mockRow(player, score, Boolean(usingReal));
      });

      list.sort((a, b) => (recordConfig.recordMode === "min" ? a.score - b.score : b.score - a.score));
      return list;
    }

    return sortedRanking(tab).map((player) => mockRow(
      player,
      tab === "semanal" ? player.weeklyScore :
      tab === "mensal" ? player.monthlyScore :
      tab === "vitorias" ? player.wins :
      tab === "sequencia" ? player.winStreak :
      player.score
    ));
  }, [gameId, myRecord, onlineRows, recordConfig.recordMode, tab]);

  const usingOnline = onlineRows.length > 0;
  const loading = loadingKey === activeKey;

  function formatScore(score: number) {
    if (tab === "porJogo") return formatRecordValue(gameId, score);
    return score.toLocaleString("pt-BR");
  }

  function statLabel() {
    if (tab === "vitorias") return "vitórias";
    if (tab === "sequencia") return "sequência";
    if (tab === "porJogo") return recordConfig.recordLabel;
    if (tab === "geral" && usingOnline) return "XP";
    if (tab === "semanal" && usingOnline) return "pontos semanais";
    if (tab === "mensal" && usingOnline) return "pontos mensais";
    return "pontos";
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {TABS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTab(option.id)}
              className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition ${
                tab === option.id
                  ? "border-violet bg-violet/15 text-ink"
                  : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {tab === "porJogo" && (
          <select
            value={gameId}
            onChange={(event) => setGameId(event.target.value)}
            className="rounded-full border border-white/10 bg-panel px-4 py-2 font-body text-sm text-ink focus:border-cyan/50"
          >
            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading && (
        <p className="mt-3 flex items-center gap-2 rounded-2xl border border-cyan/20 bg-cyan/10 px-4 py-3 font-body text-xs text-cyan">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Atualizando ranking online...
        </p>
      )}

      {error && (
        <p className="mt-3 rounded-2xl border border-amber/25 bg-amber/10 px-4 py-3 font-body text-xs text-amber">
          {error}
        </p>
      )}

      {tab === "porJogo" && myRecord?.hasRecord && !usingOnline && (
        <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan">
          <Zap className="h-3 w-3" /> Sua posição usa o recorde deste dispositivo
        </p>
      )}

      {!loading && !usingOnline && (
        <p className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 font-body text-xs text-muted">
          Ranking em modo aquecimento. Entre e jogue partidas para preencher a disputa online.
        </p>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/8 bg-panel">
        <div className="hidden grid-cols-[3rem_1fr_6rem_8rem] gap-4 border-b border-white/8 px-5 py-3 font-mono text-[10px] uppercase tracking-wider text-muted sm:grid">
          <span>#</span>
          <span>Jogador</span>
          <span>Nível</span>
          <span className="text-right">{statLabel()}</span>
        </div>

        <div className="divide-y divide-white/8">
          {rows.map((row, index) => (
            <div
              key={row.key}
              className={`grid grid-cols-[2rem_1fr_auto] items-center gap-3 px-5 py-3.5 sm:grid-cols-[3rem_1fr_6rem_8rem] sm:gap-4 ${
                row.isCurrentUser ? "bg-violet/10" : ""
              }`}
            >
              <span className="flex items-center gap-1 font-mono text-sm text-muted">
                {index < 3 ? <Crown className={`h-3.5 w-3.5 ${medalColor[index]}`} /> : null}
                {index + 1}
              </span>

              <div className="flex items-center gap-3">
                <Avatar initials={row.name.slice(0, 2).toUpperCase()} gradient={row.avatarGradient} size="sm" />
                <span className="font-body text-sm font-medium text-ink">
                  {row.name}
                  {row.isCurrentUser && (
                    <span className="ml-2 rounded-full bg-violet/20 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-violet">
                      Você
                    </span>
                  )}
                </span>
              </div>

              <span className="hidden font-mono text-xs text-muted sm:block">
                Nv. {row.level}
              </span>

              <span className="flex items-center justify-end gap-1.5 font-mono text-sm font-bold text-ink">
                {tab === "sequencia" && row.winStreak >= 5 && (
                  <Flame className="h-3.5 w-3.5 text-amber" />
                )}
                {row.isReal && (
                  <span title="Ranking online">
                    <Zap className="h-3 w-3 text-cyan" />
                  </span>
                )}
                {formatScore(row.score)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
