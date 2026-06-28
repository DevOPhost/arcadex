import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminOverviewStats from "@/components/admin/AdminOverviewStats";

export const metadata: Metadata = { title: "Admin · Visão geral — ArcadeX" };

export default function AdminOverviewPage() {
  return (
    <div>
      <AdminTopbar title="Visão geral" subtitle="Resumo real da plataforma ArcadeX." />
      <div className="px-6 py-6 sm:px-8">
        <AdminOverviewStats />
      </div>
    </div>
  );
}
