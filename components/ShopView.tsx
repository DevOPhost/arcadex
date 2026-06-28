"use client";

import { useMemo, useState } from "react";
import { Coins, ShieldCheck, Sparkles } from "lucide-react";
import { shopCategories, type ShopCategory } from "@/lib/shop-data";
import { useShopState } from "@/lib/useShopState";
import { currentUser } from "@/lib/user-data";
import ShopItemCard from "./ShopItemCard";

type Filter = "Todos" | ShopCategory;
const FILTERS: Filter[] = ["Todos", ...shopCategories];

export default function ShopView() {
  const { state, items, equippedItems, buyItem, equipItem, isAuthenticated, mode, message, pendingId } = useShopState(currentUser.xCoins);
  const [filter, setFilter] = useState<Filter>("Todos");

  const visible = useMemo(
    () => items.filter((item) => filter === "Todos" || item.category === filter),
    [filter, items]
  );

  return (
    <div>
      <div className="grid gap-4 rounded-3xl border border-white/8 bg-panel p-5 sm:p-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber/25 bg-amber/10">
            <Coins className="h-5 w-5 text-amber" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">
              {isAuthenticated && mode === "server" ? "Carteira da conta" : "Modo visitante"}
            </p>
            <p className="mt-1 flex items-center gap-2 font-display text-3xl font-semibold text-ink">
              {state ? state.balance.toLocaleString("pt-BR") : "0"}
              <span className="font-mono text-sm font-normal text-muted">X-Coins</span>
            </p>
            <p className="mt-2 max-w-xl font-body text-sm leading-relaxed text-muted">
              {isAuthenticated && mode === "server"
                ? "Compras, inventario e itens equipados ficam ligados a sua conta."
                : "Explore a vitrine agora. Entre para comprar, equipar e sincronizar seus cosméticos."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-void/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Equipados</p>
            <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted">
              <ShieldCheck className="h-3 w-3 text-cyan" /> Visual ativo
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {equippedItems.length > 0 ? equippedItems.slice(0, 4).map((item) => (
              <span key={item.id} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-body text-xs text-ink">
                {item.name}
              </span>
            )) : (
              <span className="font-body text-sm text-muted">Nenhum cosmetico equipado ainda.</span>
            )}
          </div>
        </div>
      </div>

      {message && (
        <p className="mt-3 rounded-xl border border-cyan/20 bg-cyan/10 px-4 py-3 font-body text-xs text-cyan">
          {message}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition ${
                filter === filterOption
                  ? "border-violet bg-violet/15 text-ink"
                  : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {filterOption}
            </button>
          ))}
        </div>

        {!isAuthenticated && (
          <div className="flex items-center gap-2 rounded-full border border-amber/20 bg-amber/10 px-4 py-2 font-body text-xs text-amber">
            <Sparkles className="h-3.5 w-3.5" />
            Entre para transformar previews em compras da sua conta.
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {visible.map((item) => {
          const owned = state?.ownedIds.includes(item.id) ?? false;
          const equipped = state?.equipped[item.category] === item.id;
          const canAfford = (state?.balance ?? 0) >= item.price;

          return (
            <ShopItemCard
              key={item.id}
              item={item}
              owned={owned}
              equipped={equipped}
              canAfford={canAfford}
              disabled={pendingId === item.id}
              requiresLogin={!isAuthenticated}
              onBuy={() => buyItem(item.id)}
              onEquip={() => equipItem(item.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
