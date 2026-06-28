import { Accent } from "./games-data";

export const accentText: Record<Accent, string> = {
  violet: "text-violet",
  cyan: "text-cyan",
  amber: "text-amber",
};

export const accentBorder: Record<Accent, string> = {
  violet: "border-violet/50",
  cyan: "border-cyan/50",
  amber: "border-amber/50",
};

// Full literal strings (incl. variant) so Tailwind's JIT scanner can detect them —
// dynamically concatenating "hover:" + a variable at runtime does not work.
export const accentHoverBorder: Record<Accent, string> = {
  violet: "hover:border-violet/50",
  cyan: "hover:border-cyan/50",
  amber: "hover:border-amber/50",
};

export const accentGlow: Record<Accent, string> = {
  violet: "shadow-glow-violet",
  cyan: "shadow-glow-cyan",
  amber: "shadow-glow-amber",
};

export const accentBg: Record<Accent, string> = {
  violet: "bg-violet",
  cyan: "bg-cyan",
  amber: "bg-amber",
};

export const accentGradient: Record<Accent, string> = {
  violet: "from-violet/30 via-violet/5 to-transparent",
  cyan: "from-cyan/30 via-cyan/5 to-transparent",
  amber: "from-amber/30 via-amber/5 to-transparent",
};

export const accentSoftBg: Record<Accent, string> = {
  violet: "bg-violet/10",
  cyan: "bg-cyan/10",
  amber: "bg-amber/10",
};
