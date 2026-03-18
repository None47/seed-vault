import { AdminSidebar } from "@/components/shared/AdminSidebar";
import { requireAdmin } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-[var(--bg)] pl-60">
      <AdminSidebar />
      <div>{children}</div>
    </div>
  );
}
