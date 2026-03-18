import { BuyerSidebar } from "@/components/shared/BuyerSidebar";
import { requireBuyer } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireBuyer();
  return (
    <div className="min-h-screen bg-[var(--bg)] lg:pl-60">
      <BuyerSidebar />
      <div>{children}</div>
    </div>
  );
}
