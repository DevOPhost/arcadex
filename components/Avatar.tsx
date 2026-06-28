export default function Avatar({
  initials,
  gradient,
  size = "md",
  frame = "none",
}: {
  initials: string;
  gradient: string;
  size?: "sm" | "md" | "lg" | "xl";
  frame?: "none" | "circuit" | "flame" | "crown";
}) {
  const sizes = {
    sm: "h-8 w-8 text-[10px]",
    md: "h-10 w-10 text-xs",
    lg: "h-16 w-16 text-lg",
    xl: "h-24 w-24 text-2xl",
  };
  const frameClasses = {
    none: "border-white/10",
    circuit: "border-cyan/40 shadow-glow-cyan",
    flame: "border-violet/50 shadow-glow-violet",
    crown: "border-amber/50 shadow-glow-amber",
  };

  return (
    <div className={`relative shrink-0 rounded-full border-2 p-0.5 ${frameClasses[frame]}`}>
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-display font-bold text-void ${gradient} ${sizes[size]}`}
      >
        <span className="absolute inset-1 rounded-full border border-white/25" />
        <span className="absolute -left-1 top-1/4 h-px w-full rotate-[-22deg] bg-white/25" />
        <span className="relative">{initials}</span>
      </div>
      {frame === "crown" && (
        <span className="absolute -right-1 -top-1 h-3 w-3 rotate-45 rounded-sm bg-amber shadow-glow-amber" />
      )}
    </div>
  );
}
