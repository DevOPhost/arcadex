import { CheckCircle2, XCircle } from "lucide-react";
import { matchHistory } from "@/lib/match-history";
import { getGameById } from "@/lib/games-data";

export default function MatchHistory() {
  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet">
        Histórico de partidas
      </p>

      <div className="mt-4 divide-y divide-white/8">
        {matchHistory.map((m) => {
          const game = getGameById(m.gameId);
          if (!game) return null;
          const win = m.result === "Vitória";

          return (
            <div key={m.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                {win ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-muted" />
                )}
                <div>
                  <p className="font-body text-sm font-medium text-ink">{game.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{m.when}</p>
                </div>
              </div>

              <div className="text-right">
                <p className={`font-mono text-sm font-bold ${win ? "text-cyan" : "text-muted"}`}>
                  {m.result}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {m.score.toLocaleString("pt-BR")} pts
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
