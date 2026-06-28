import Link from "next/link";

type BrandMarkProps = {
  href?: string;
  compact?: boolean;
  className?: string;
};

function Mark() {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-cyan/30 bg-void shadow-glow-cyan">
      <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(41,230,224,0.22),transparent_42%,rgba(177,78,255,0.28))]" />
      <span className="absolute left-1/2 top-1/2 h-7 w-1 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-full bg-cyan shadow-glow-cyan" />
      <span className="absolute left-1/2 top-1/2 h-7 w-1 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full bg-violet shadow-glow-violet" />
      <span className="absolute inset-x-2 top-2 h-px bg-ink/35" />
      <span className="absolute inset-x-2 bottom-2 h-px bg-ink/20" />
    </span>
  );
}

export default function BrandMark({ href = "/", compact = false, className = "" }: BrandMarkProps) {
  const content = (
    <>
      <Mark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Arcade<span className="text-violet">X</span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-muted">
            Play collective
          </span>
        </span>
      )}
    </>
  );

  return (
    <Link href={href} className={`flex items-center gap-2.5 ${className}`} aria-label="ArcadeX">
      {content}
    </Link>
  );
}
