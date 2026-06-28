"use client";

import Link from "next/link";
import { Coins, Check, Lock } from "lucide-react";
import { ShopItem, Rarity } from "@/lib/shop-data";
import ShopItemPreview from "./ShopItemPreview";

const RARITY_STYLE: Record<Rarity, string> = {
  Comum: "text-ink/70 border-white/15",
  Raro: "text-cyan border-cyan/30",
  Épico: "text-violet border-violet/30",
  Lendário: "text-amber border-amber/30",
};

export default function ShopItemCard({
  item,
  owned,
  equipped,
  canAfford,
  onBuy,
  onEquip,
  disabled = false,
  requiresLogin = false,
}: {
  item: ShopItem;
  owned: boolean;
  equipped: boolean;
  canAfford: boolean;
  onBuy: () => unknown;
  onEquip: () => unknown;
  disabled?: boolean;
  requiresLogin?: boolean;
}) {
  return (
    <div className={`group flex flex-col overflow-hidden rounded-3xl border bg-panel/95 p-4 transition hover:-translate-y-1 ${equipped ? "border-cyan/45 shadow-glow-cyan" : "border-white/8 hover:border-white/18"}`}>
      <ShopItemPreview item={item} />

      <div className="mt-4 flex items-start justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          {item.category}
        </p>
        <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${RARITY_STYLE[item.rarity]}`}>
          {item.rarity}
        </span>
      </div>

      <h3 className="mt-1 font-display text-lg font-semibold text-ink">{item.name}</h3>
      <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted">{item.description}</p>

      <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4">
        <span className="flex items-center gap-1.5 font-mono text-sm font-bold text-amber">
          <Coins className="h-3.5 w-3.5" />
          {item.price.toLocaleString("pt-BR")}
        </span>

        {equipped ? (
          <span className="flex items-center gap-1.5 rounded-full bg-cyan/15 px-3 py-1.5 font-body text-xs font-semibold text-cyan">
            <Check className="h-3.5 w-3.5" /> Equipado
          </span>
        ) : owned ? (
          <button
            onClick={onEquip}
            disabled={disabled}
            className="rounded-full border border-white/15 px-4 py-1.5 font-body text-xs font-semibold text-ink transition hover:border-cyan/50 hover:text-cyan disabled:cursor-wait disabled:opacity-60"
          >
            {disabled ? "..." : "Equipar"}
          </button>
        ) : requiresLogin ? (
          <Link
            href="/login?next=/loja"
            className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 font-body text-xs font-semibold text-ink transition hover:border-cyan/50 hover:text-cyan"
          >
            <Lock className="h-3.5 w-3.5" />
            Entrar
          </Link>
        ) : (
          <button
            onClick={onBuy}
            disabled={!canAfford || disabled}
            className="rounded-full bg-violet px-4 py-1.5 font-body text-xs font-semibold text-ink transition hover:bg-violet/90 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-muted"
          >
            {disabled ? "..." : canAfford ? "Comprar" : "Saldo insuficiente"}
          </button>
        )}
      </div>
    </div>
  );
}
