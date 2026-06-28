import type { Metadata } from "next";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminSecurityReview from "@/components/admin/AdminSecurityReview";

export const metadata: Metadata = { title: "Admin · Segurança — ArcadeX" };

export default function AdminSecurityPage() {
  return (
    <div>
      <AdminTopbar title="Segurança" subtitle="Revisão de partidas suspeitas, eventos e auditoria operacional." />
      <div className="px-6 py-6 sm:px-8">
        <AdminSecurityReview />
      </div>
    </div>
  );
}
