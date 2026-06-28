import Link from "next/link";
import { Trophy, ArrowUpRight } from "lucide-react";
import { CurrentUser } from "@/lib/user-data";

export default function RankingSnapshot({ user }: { user: CurrentUser }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-panel p-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet">
          Seu ranking
        </p>
        <Link
          href="/ranking"
          className="flex items-center gap-1 font-body text-xs text-muted transition hover:text-ink"
        >
          Ver completo <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-violet/10 p-4">
          <Trophy className="h-4 w-4 text-violet" />
          <p className="mt-2 font-mono text-2xl font-bold text-ink">#{user.rankGeneral}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
            Ranking geral
          </p>
        </div>
        <div className="rounded-xl bg-amber/10 p-4">
          <Trophy className="h-4 w-4 text-amber" />
          <p className="mt-2 font-mono text-2xl font-bold text-ink">#{user.rankWeekly}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
            Ranking semanal
          </p>
        </div>
      </div>
    </div>
  );
}
