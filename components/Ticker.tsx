const FEED = [
  "NOVO RECORDE — Snake Neon · 18.420 pts",
  "DESAFIO DO DIA — Xadrez Rápido: mate em 3",
  "RANKING SEMANAL — Top 10 fecha em 2 dias",
  "CONQUISTA DESBLOQUEADA — Invencível por 5 partidas",
  "LABIRINTO DIÁRIO — 4.302 jogadores já tentaram hoje",
  "SUBIU DE NÍVEL — +150 XP em Quiz Battle",
];

export default function Ticker() {
  const track = [...FEED, ...FEED];

  return (
    <div
      className="relative overflow-hidden border-b border-white/5 bg-panel py-2"
      role="marquee"
      aria-label="Atividade ao vivo da ArcadeX"
    >
      <div className="flex w-max animate-marquee gap-12 motion-reduce:animate-none">
        {track.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-wider text-muted"
          >
            <span className="h-1 w-1 rounded-full bg-amber shadow-glow-amber" />
            {item}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-panel to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-panel to-transparent" />
    </div>
  );
}
