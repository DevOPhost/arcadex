import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminCrudTable, { type AdminField } from "@/components/admin/AdminCrudTable";

export const metadata: Metadata = { title: "Admin · Itens da loja — ArcadeX" };

const fields: AdminField[] = [
  { key: "id", label: "ID", type: "text" },
  { key: "name", label: "Nome", type: "text" },
  { key: "category", label: "Categoria", type: "text" },
  { key: "rarity", label: "Raridade", type: "select", options: ["Comum", "Raro", "Épico", "Lendário"] },
  { key: "price", label: "Preço", type: "number" },
  { key: "accent", label: "Accent", type: "select", options: ["violet", "cyan", "amber"] },
  { key: "owned_by_default", label: "Padrão", type: "checkbox" },
  { key: "active", label: "Ativo", type: "checkbox" },
];

export default function AdminShopPage() {
  return (
    <div>
      <AdminTopbar title="Itens da loja" subtitle="CRUD real de cosméticos em shop_items." />
      <div className="px-6 py-6 sm:px-8">
        <AdminCrudTable
          endpoint="/api/admin/shop-items"
          fields={fields}
          allowCreate
          createDefaults={{
            id: "",
            name: "",
            category: "Avatar",
            rarity: "Comum",
            price: 100,
            accent: "violet",
            owned_by_default: false,
            active: true,
          }}
          emptyLabel="Nenhum item encontrado."
        />
      </div>
    </div>
  );
}
