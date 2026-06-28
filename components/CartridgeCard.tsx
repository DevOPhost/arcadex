"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Disc3 } from "lucide-react";
import { Game } from "@/lib/games-data";
import { accentGlow, accentText, accentGradient } from "@/lib/accent";

export default function CartridgeCard({
  game,
  className = "",
}: {
  game: Game;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), {
    stiffness: 200,
    damping: 20,
  });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className={`group relative w-56 shrink-0 rounded-2xl border border-white/10 bg-panel/80 p-4 ${accentGlow[game.accent]} ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${accentGradient[game.accent]} opacity-60`}
      />

      <div className="relative flex items-center justify-between">
        {game.badge && (
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
            {game.badge}
          </span>
        )}
        <Disc3 className={`ml-auto h-4 w-4 ${accentText[game.accent]}`} strokeWidth={2} />
      </div>

      <p className="relative mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        {game.category}
      </p>
      <h3 className="relative mt-1 font-display text-xl font-semibold text-ink">
        {game.name}
      </h3>
      <p className="relative mt-2 font-body text-xs leading-relaxed text-muted">
        {game.tagline}
      </p>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>{game.difficulty}</span>
        <span>{game.players}</span>
      </div>
    </motion.div>
  );
}
