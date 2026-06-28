import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-void lg:flex-row">
      <AdminSidebar />
      <div className="flex-1 pt-16 lg:pt-0">{children}</div>
    </div>
  );
}
