import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminUsersManager from "@/components/admin/AdminUsersManager";

export const metadata: Metadata = { title: "Admin · Usuários — ArcadeX" };

export default function AdminUsersPage() {
  return (
    <div>
      <AdminTopbar title="Usuários" subtitle="Perfis reais, roles, status e volume de partidas." />
      <div className="px-6 py-6 sm:px-8">
        <AdminUsersManager />
      </div>
    </div>
  );
}
