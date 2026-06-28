import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminCrudTable, { type AdminField } from "@/components/admin/AdminCrudTable";

export const metadata: Metadata = { title: "Admin · Conquistas & Missões — ArcadeX" };

const missionFields: AdminField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "title", label: "Título", type: "text" },
  { key: "frequency", label: "Frequência", type: "select", options: ["daily", "weekly", "seasonal", "fixed"] },
  { key: "requirement_type", label: "Requisito", type: "select", options: ["total_matches", "game_matches", "win_matches", "score_sum", "score_at_least", "distinct_games", "distinct_days"] },
  { key: "target_value", label: "Meta", type: "number" },
  { key: "reward_xp", label: "XP", type: "number" },
  { key: "reward_x_coins", label: "X-Coins", type: "number" },
  { key: "game_id", label: "Jogo", type: "text" },
  { key: "active", label: "Ativa", type: "checkbox" },
];

const achievementFields: AdminField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "title", label: "Título", type: "text" },
  { key: "rarity", label: "Raridade", type: "select", options: ["Comum", "Raro", "Épico", "Lendário"] },
  { key: "requirement_type", label: "Requisito", type: "select", options: ["first_win", "win_count", "game_win_count", "match_count", "game_match_count", "score_at_least", "score_at_most", "level_at_least", "inventory_count", "new_record"] },
  { key: "requirement_value", label: "Valor", type: "number" },
  { key: "game_id", label: "Jogo", type: "text" },
  { key: "active", label: "Ativa", type: "checkbox" },
];

export default function AdminAchievementsMissionsPage() {
  return (
    <div>
      <AdminTopbar
        title="Conquistas & Missões"
        subtitle="Regras de progressão, recompensas e catálogo de objetivos."
      />

      <div className="space-y-8 px-6 py-6 sm:px-8">
        <section className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Missões</p>
          <AdminCrudTable
            endpoint="/api/admin/missions"
            fields={missionFields}
            allowCreate
            createDefaults={{
              id: "",
              title: "",
              description: "Descrição da missão.",
              frequency: "daily",
              requirement_type: "total_matches",
              target_value: 1,
              reward_xp: 50,
              reward_x_coins: 0,
              game_id: "",
              active: true,
            }}
            emptyLabel="Nenhuma missão encontrada."
          />
        </section>

        <section className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber">Conquistas</p>
          <AdminCrudTable
            endpoint="/api/admin/achievements"
            fields={achievementFields}
            allowCreate
            createDefaults={{
              id: "",
              title: "",
              description: "Descrição da conquista.",
              rarity: "Comum",
              requirement_type: "match_count",
              requirement_value: 1,
              game_id: "",
              active: true,
            }}
            emptyLabel="Nenhuma conquista encontrada."
          />
        </section>
      </div>
    </div>
  );
}
