"use client";

import { useEffect, useState } from "react";
import { Coins, Gamepad2, LayoutGrid, Medal, ShieldAlert, Target, Users } from "lucide-react";

type OverviewPayload = {
  players: number;
  games: number;
  missions: number;
  achievements: number;
  shopItems: number;
  matchesToday: number;
  xCoins: number;
  suspiciousMatches: number;
};

const CARDS = [
  { key: "players", icon: Users, label: "Jogadores" },
  { key: "matchesToday", icon: Gamepad2, label: "Partidas hoje" },
  { key: "games", icon: LayoutGrid, label: "Jogos" },
  { key: "shopItems", icon: Coins, label: "Itens da loja" },
  { key: "missions", icon: Target, label: "Missões" },
  { key: "achievements", icon: Medal, label: "Conquistas" },
  { key: "suspiciousMatches", icon: ShieldAlert, label: "Em revisão" },
] as const;

export default function AdminOverviewStats() {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.error ?? "Não foi possível carregar o admin.");
        if (active) setData(payload);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Não foi possível carregar o admin.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-400/30 bg-red-400/10 p-5 font-body text-sm text-red-200">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {CARDS.map((card) => {
          const Icon = card.icon;
          const value = data ? data[card.key].toLocaleString("pt-BR") : "...";
          return (
            <div key={card.key} className="rounded-2xl border border-white/8 bg-panel p-5">
              <Icon className="h-4 w-4 text-cyan" strokeWidth={2} />
              <p className="mt-3 font-mono text-2xl font-bold text-ink">{value}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted">{card.label}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/8 bg-panel p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">
          X-Coins em circulação
        </p>
        <p className="mt-2 font-mono text-3xl font-bold text-ink">
          {data ? data.xCoins.toLocaleString("pt-BR") : "..."}
        </p>
        <p className="mt-2 max-w-xl font-body text-xs text-muted">
          Valor agregado dos perfis reais. Alterações de saldo continuam restritas às transações do servidor.
        </p>
      </div>
    </div>
  );
}
