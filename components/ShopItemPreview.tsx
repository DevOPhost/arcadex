"use client";

import Avatar from "./Avatar";
import type { ShopItem } from "@/lib/shop-data";

const rarityGlow: Record<ShopItem["rarity"], string> = {
  Comum: "shadow-[0_0_26px_rgba(255,255,255,0.08)]",
  Raro: "shadow-glow-cyan",
  "Épico": "shadow-glow-violet",
  Lendário: "shadow-glow-amber",
};

export default function ShopItemPreview({ item }: { item: ShopItem }) {
  const accent =
    item.accent === "cyan"
      ? "from-cyan to-violet"
      : item.accent === "amber"
        ? "from-amber to-violet"
        : "from-violet to-cyan";

  return (
    <div className={`relative h-44 overflow-hidden rounded-2xl border border-white/10 bg-void ${rarityGlow[item.rarity]}`}>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),transparent_38%,rgba(255,255,255,0.03))]" />
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />

      <div className="relative flex h-full items-center justify-center p-5">
        {item.category === "Avatar" && (
          <Avatar initials="AX" gradient={accent} size="xl" frame={item.rarity === "Lendário" ? "crown" : "circuit"} />
        )}

        {item.category === "Moldura" && (
          <Avatar initials="XP" gradient="from-cyan to-violet" size="xl" frame={item.id.includes("coroa") ? "crown" : item.id.includes("chamas") ? "flame" : "circuit"} />
        )}

        {item.category === "Tema de perfil" && (
          <div className="w-full max-w-[13rem] rounded-2xl border border-white/12 bg-white/8 p-3">
            <div className={`h-14 rounded-xl bg-gradient-to-r ${accent}`} />
            <div className="mt-3 h-3 w-24 rounded-full bg-white/20" />
            <div className="mt-2 h-2 w-32 rounded-full bg-white/10" />
          </div>
        )}

        {item.category === "Tema de tabuleiro" && (
          <div className="grid w-32 grid-cols-4 overflow-hidden rounded-2xl border border-white/15">
            {Array.from({ length: 16 }).map((_, index) => (
              <span key={index} className={`aspect-square ${(index + Math.floor(index / 4)) % 2 ? `bg-gradient-to-br ${accent}` : "bg-white/8"}`} />
            ))}
          </div>
        )}

        {item.category === "Efeito de vitória" && (
          <div className="flex items-end gap-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <span
                key={index}
                className={`w-3 rounded-full bg-gradient-to-t ${accent}`}
                style={{ height: `${36 + (index % 4) * 18}px` }}
              />
            ))}
          </div>
        )}

        {item.category === "Badge especial" && (
          <div className={`flex h-28 w-28 rotate-45 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br ${accent}`}>
            <span className="-rotate-45 font-display text-2xl font-bold text-void">AX</span>
          </div>
        )}

        {item.category === "Fundo de perfil" && (
          <div className="relative h-28 w-48 overflow-hidden rounded-2xl border border-white/15">
            <div className={`absolute inset-0 bg-gradient-to-br ${accent}`} />
            <div className="absolute inset-3 rounded-xl border border-white/20 bg-void/35" />
            <div className="absolute bottom-5 left-5 h-3 w-24 rounded-full bg-white/55" />
          </div>
        )}
      </div>
    </div>
  );
}
