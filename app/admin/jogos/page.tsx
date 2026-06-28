import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminCrudTable, { type AdminField } from "@/components/admin/AdminCrudTable";

export const metadata: Metadata = { title: "Admin · Jogos — ArcadeX" };

const fields: AdminField[] = [
  { key: "id", label: "ID", type: "text", readOnly: true },
  { key: "name", label: "Nome", type: "text" },
  { key: "category", label: "Categoria", type: "text" },
  { key: "record_mode", label: "Recorde", type: "select", options: ["max", "min"] },
  { key: "record_unit", label: "Unidade", type: "text" },
  { key: "active", label: "Ativo", type: "checkbox" },
];

export default function AdminGamesPage() {
  return (
    <div>
      <AdminTopbar title="Jogos" subtitle="Catálogo real vindo da tabela games." />
      <div className="px-6 py-6 sm:px-8">
        <AdminCrudTable
          endpoint="/api/admin/games"
          fields={fields}
          emptyLabel="Nenhum jogo encontrado."
        />
      </div>
    </div>
  );
}
