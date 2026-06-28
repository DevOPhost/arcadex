"use client";

import { useMemo, useState } from "react";
import { Flag } from "lucide-react";
import { useMissionsState, type MissionViewRow } from "@/lib/useMissionsState";
import MissionRow from "./MissionRow";

type Tab = MissionViewRow["frequency"];

function tabLabel(tab: Tab) {
  if (tab === "Diaria") return "Diárias";
  if (tab === "Semanal") return "Semanais";
  if (tab === "Temporada") return "Temporada";
  return "Fixas";
}

export default function MissionsView() {
  const [tab, setTab] = useState<Tab>("Diaria");
  const { missions, loading, error, message, pendingId, isAuthenticated, claimMission } = useMissionsState();

  const tabs = useMemo(() => {
    const available = Array.from(new Set(missions.map((mission) => mission.frequency)));
    return available.length ? available : ["Diaria", "Semanal"] as Tab[];
  }, [missions]);

  const visible = useMemo(() => missions.filter((mission) => mission.frequency === tab), [missions, tab]);
  const completedCount = missions.filter((mission) => mission.progress >= mission.target).length;

  return (
    <div>
      <div className="flex flex-col gap-6 rounded-2xl border border-white/8 bg-panel p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/15">
            <Flag className="h-5 w-5 text-violet" strokeWidth={2} />
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {completedCount} de {missions.length} missões concluídas
            </p>
            <p className="font-body text-sm text-muted">
              {isAuthenticated
                ? "Resgate missões prontas para ganhar XP e X-Coins."
                : "Entre para salvar progresso e recompensas no seu perfil."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((option) => (
            <button
              key={option}
              onClick={() => setTab(option)}
              className={`rounded-full border px-4 py-1.5 font-body text-sm font-medium transition ${
                tab === option
                  ? "border-violet bg-violet/15 text-ink"
                  : "border-white/10 text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {tabLabel(option)}
            </button>
          ))}
        </div>
      </div>

      {(message || error) && (
        <p
          className={`mt-3 rounded-xl border px-4 py-3 font-body text-xs ${
            error ? "border-red-400/30 bg-red-400/10 text-red-200" : "border-cyan/20 bg-cyan/10 text-cyan"
          }`}
        >
          {error || message}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {loading && (
          <div className="rounded-2xl border border-white/8 bg-panel p-6 font-body text-sm text-muted">
            Carregando missões...
          </div>
        )}

        {!loading && visible.length === 0 && (
          <div className="rounded-2xl border border-white/8 bg-panel p-6 font-body text-sm text-muted">
            Nenhuma missão disponível neste filtro.
          </div>
        )}

        {!loading && visible.map((mission) => (
          <MissionRow
            key={mission.id}
            mission={mission}
            claimed={mission.claimed}
            pending={pendingId === mission.id}
            onClaim={() => claimMission(mission.id)}
          />
        ))}
      </div>
    </div>
  );
}
