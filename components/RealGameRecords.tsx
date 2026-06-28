"use client";

import Link from "next/link";
import { Trophy, Zap } from "lucide-react";
import { useAllGameRecords } from "@/lib/useAllGameRecords";
import { getGameById, getRecordConfig } from "@/lib/games-data";
import { accentText, accentSoftBg } from "@/lib/accent";

export default function RealGameRecords() {
  const { records, totalMatches, formatRecord } = useAllGameRecords();

  if (!records) {
    return (
      <div className="rounded-2xl border border-white/8 bg-panel p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
          Seus recordes
        </p>
        <div className="mt-4 space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  const played = records.filter((r) => r.matches > 0);

  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
          Seus recordes
        </p>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
          {totalMatches} partidas jogadas
        </span>
      </div>

      {played.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-white/10 py-8 text-center">
          <Trophy className="mx-auto h-6 w-6 text-muted/50" />
          <p className="mt-2 font-body text-sm text-muted">
            Você ainda não registrou partidas neste dispositivo.
          </p>
          <Link
            href="/jogos"
            className="mt-3 inline-block font-body text-xs font-medium text-cyan transition hover:text-ink"
          >
            Ir para a biblioteca →
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {played.map((r) => {
            const game = getGameById(r.gameId);
            if (!game) return null;
            const recordConfig = getRecordConfig(r.gameId);
            const Icon = game.icon;
            return (
              <Link
                key={r.gameId}
                href={`/jogos/${r.gameId}`}
                className="flex items-center gap-4 rounded-xl border border-white/8 p-4 transition hover:border-white/20"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${accentSoftBg[game.accent]}`}
                >
                  <Icon className={`h-4 w-4 ${accentText[game.accent]}`} strokeWidth={2} />
                </div>
                <div className="flex-1">
                  <p className="font-body text-sm font-medium text-ink">{game.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {r.matches} partida{r.matches !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="flex items-center gap-1 font-mono text-sm font-bold text-amber">
                    <Trophy className="h-3 w-3" />
                    {formatRecord(r)}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {recordConfig.recordLabel}
                  </p>
                </div>
              </Link>
            );
          })}

          {records.filter((r) => r.matches === 0).length > 0 && (
            <p className="pt-1 font-mono text-[10px] uppercase tracking-wider text-muted">
              +{records.filter((r) => r.matches === 0).length} jogos ainda sem partidas registradas
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-white/10 px-4 py-3">
        <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
        <p className="font-body text-xs text-muted">
          Entre na sua conta para sincronizar progresso entre sessoes e disputar rankings online.
        </p>
      </div>
    </div>
  );
}
