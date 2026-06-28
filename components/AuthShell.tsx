import { TrendingUp, Trophy, Crown } from "lucide-react";
import BrandMark from "./BrandMark";

const PERKS = [
  { icon: TrendingUp, text: "Suba de nível e desbloqueie temas e molduras" },
  { icon: Trophy, text: "Dispute o ranking geral, semanal e por jogo" },
  { icon: Crown, text: "Conquiste medalhas e complete missões diárias" },
];

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-void lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/5 bg-panel p-12 lg:flex">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet/20 blur-[120px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan/15 blur-[120px]" />
        <div className="pointer-events-none absolute inset-0 scanlines opacity-30" />
        <div className="pointer-events-none absolute inset-0 grain" />

        <BrandMark className="relative" />

        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">{eyebrow}</p>
          <h1 className="mt-3 max-w-sm font-display text-4xl font-semibold leading-tight text-ink">
            {title}
          </h1>
          <p className="mt-3 max-w-sm font-body text-sm leading-relaxed text-muted">{subtitle}</p>

          <ul className="mt-10 space-y-4">
            {PERKS.map((p) => (
              <li key={p.text} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet/15">
                  <p.icon className="h-4 w-4 text-violet" strokeWidth={2} />
                </span>
                <span className="mt-1 font-body text-sm text-ink/85">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[11px] text-muted">
          18 jogos · ranking ao vivo · 100% grátis
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <BrandMark className="mb-10 lg:hidden" />

        <div className="w-full max-w-sm">{children}</div>
      </div>
    </main>
  );
}
