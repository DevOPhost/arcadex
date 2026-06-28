"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { shopItems, getShopItem, type ShopItem } from "./shop-data";

type ShopState = {
  balance: number;
  ownedIds: string[];
  equipped: Record<string, string>;
};

type RemoteShopItem = {
  id: string;
  name: string;
  category: string;
  rarity: string;
  price: number;
  description: string | null;
  accent: string | null;
  owned_by_default: boolean;
};

type RemoteInventoryItem = {
  shop_item_id: string;
  equipped: boolean;
};

type ShopPayload = {
  mode: "local" | "server";
  isAuthenticated: boolean;
  items: RemoteShopItem[];
  inventory: RemoteInventoryItem[];
  balance: number | null;
  warning?: string;
};

const STORAGE_KEY = "arcadex:shop";

function defaultState(startingBalance: number): ShopState {
  const owned = shopItems.filter((item) => item.ownedByDefault).map((item) => item.id);
  const equipped: Record<string, string> = {};
  owned.forEach((id) => {
    const item = getShopItem(id);
    if (item) equipped[item.category] = id;
  });
  return { balance: startingBalance, ownedIds: owned, equipped };
}

function readLocalState(startingBalance: number) {
  let initial = defaultState(startingBalance);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) initial = JSON.parse(raw);
  } catch {
    // keep default state
  }
  return initial;
}

function normalizeItem(row: RemoteShopItem): ShopItem | null {
  const local = getShopItem(row.id);
  if (!local) return null;

  return {
    ...local,
    name: row.name,
    category: row.category as ShopItem["category"],
    rarity: row.rarity as ShopItem["rarity"],
    price: row.price,
    accent: (row.accent || local.accent) as ShopItem["accent"],
    description: row.description || local.description,
    ownedByDefault: row.owned_by_default,
  };
}

function stateFromRemote(payload: ShopPayload, localFallback: ShopState): ShopState {
  if (!payload.isAuthenticated || payload.balance == null) return localFallback;

  const ownedIds = new Set<string>();
  const equipped: Record<string, string> = {};

  payload.inventory.forEach((entry) => {
    ownedIds.add(entry.shop_item_id);
    if (!entry.equipped) return;

    const item = payload.items.find((shopItem) => shopItem.id === entry.shop_item_id);
    if (item) equipped[item.category] = entry.shop_item_id;
  });

  return {
    balance: payload.balance,
    ownedIds: Array.from(ownedIds),
    equipped,
  };
}

export function useShopState(startingBalance: number) {
  const [state, setState] = useState<ShopState | null>(null);
  const [items, setItems] = useState<ShopItem[]>(shopItems);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mode, setMode] = useState<"local" | "server">("local");
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const stateRef = useRef<ShopState | null>(null);

  const persistLocal = useCallback((next: ShopState) => {
    stateRef.current = next;
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore local persistence failures
    }
  }, []);

  const reload = useCallback(async () => {
    const localState = readLocalState(startingBalance);
    stateRef.current = localState;
    setState(localState);

    try {
      const response = await fetch("/api/shop", { cache: "no-store" });
      if (!response.ok) return;

      const payload = await response.json() as ShopPayload;
      const normalizedItems = payload.items.map(normalizeItem).filter(Boolean) as ShopItem[];
      if (normalizedItems.length > 0) setItems(normalizedItems);

      const nextState = stateFromRemote(payload, localState);
      stateRef.current = nextState;
      setState(nextState);
      setMode(payload.mode);
      setIsAuthenticated(payload.isAuthenticated);
      setMessage(payload.warning ?? "");
    } catch {
      setMode("local");
      setIsAuthenticated(false);
    }
  }, [startingBalance]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const buyItem = useCallback(async (id: string) => {
    const current = stateRef.current;
    const item = items.find((shopItem) => shopItem.id === id) ?? getShopItem(id);
    if (!current || !item) return { ok: false as const, reason: "not-found" as const };
    if (current.ownedIds.includes(id)) return { ok: false as const, reason: "owned" as const };
    if (current.balance < item.price) return { ok: false as const, reason: "insufficient" as const };

    setPendingId(id);
    setMessage("");

    if (isAuthenticated && mode === "server") {
      const response = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: id }),
      });

      const payload = await response.json().catch(() => null);
      setPendingId(null);

      if (!response.ok) {
        setMessage(payload?.error ?? "Não foi possível comprar este item.");
        return { ok: false as const, reason: "server" as const };
      }

      await reload();
      setMessage("Item comprado e salvo na sua conta.");
      return { ok: true as const };
    }

    const next: ShopState = {
      balance: current.balance - item.price,
      ownedIds: [...current.ownedIds, id],
      equipped: { ...current.equipped, [item.category]: id },
    };

    persistLocal(next);
    setPendingId(null);
    setMessage("Compra salva no modo visitante. Entre para usar sua conta.");
    return { ok: true as const };
  }, [isAuthenticated, items, mode, persistLocal, reload]);

  const equipItem = useCallback(async (id: string) => {
    const current = stateRef.current;
    const item = items.find((shopItem) => shopItem.id === id) ?? getShopItem(id);
    if (!current || !item || !current.ownedIds.includes(id)) return;

    setPendingId(id);
    setMessage("");

    if (isAuthenticated && mode === "server") {
      const response = await fetch("/api/shop/equip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: id }),
      });

      const payload = await response.json().catch(() => null);
      setPendingId(null);

      if (!response.ok) {
        setMessage(payload?.error ?? "Não foi possível equipar este item.");
        return;
      }

      await reload();
      setMessage("Item equipado.");
      return;
    }

    persistLocal({ ...current, equipped: { ...current.equipped, [item.category]: id } });
    setPendingId(null);
    setMessage("Item equipado no modo visitante.");
  }, [isAuthenticated, items, mode, persistLocal, reload]);

  const equippedItems = useMemo(() => {
    if (!state) return [];
    return Object.values(state.equipped)
      .map((id) => items.find((item) => item.id === id) ?? getShopItem(id))
      .filter((item): item is ShopItem => Boolean(item));
  }, [items, state]);

  return useMemo(() => ({
    state,
    items,
    equippedItems,
    buyItem,
    equipItem,
    isAuthenticated,
    mode,
    message,
    pendingId,
  }), [buyItem, equipItem, equippedItems, isAuthenticated, items, message, mode, pendingId, state]);
}
