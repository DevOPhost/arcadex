import { getGameById } from "@/lib/games-data";
import { statsForGame } from "@/lib/game-stats";
import { accentText, accentSoftBg } from "@/lib/accent";

export default function ProfileStatsByGame({ gameIds }: { gameIds: string[] }) {
  const rows = gameIds
    .map((id) => {
      const game = getGameById(id);
      if (!game) return null;
      return { game, stat: statsForGame("Marina Castro", id) };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">
        Estatísticas por jogo
      </p>

      <div className="mt-4 space-y-3">
        {rows.map(({ game, stat }) => {
          const Icon = game.icon;
          const rate = Math.round((stat.wins / stat.matches) * 100);

          return (
            <div
              key={game.id}
              className="flex flex-col gap-3 rounded-xl border border-white/8 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentSoftBg[game.accent]}`}>
                  <Icon className={`h-4 w-4 ${accentText[game.accent]}`} strokeWidth={2} />
                </div>
                <div>
                  <p className="font-body text-sm font-medium text-ink">{game.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                    {game.category}
                  </p>
                </div>
              </div>

              <div className="flex gap-5 font-mono text-xs text-muted sm:gap-8">
                <span>
                  <span className="text-ink">{stat.matches}</span> partidas
                </span>
                <span>
                  <span className="text-ink">{rate}%</span> vitórias
                </span>
                <span>
                  <span className="text-ink">{stat.bestScore.toLocaleString("pt-BR")}</span> recorde
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
