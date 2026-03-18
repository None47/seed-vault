import { AppTopbar } from "@/components/shared/AppTopbar";
import { KYCQueue } from "@/components/admin/KYCQueue";
import { prisma } from "@/lib/prisma";

export default async function AdminKycPage() {
  const buyers = await prisma.user.findMany({
    where: { role: "BUYER" },
    include: { buyerProfile: true, documents: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <AppTopbar title="KYC Approvals" />
      <div className="p-6">
        <KYCQueue buyers={buyers} />
      </div>
    </>
  );
}
