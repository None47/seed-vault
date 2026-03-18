import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { Table } from "@/components/ui/Table";
import { prisma } from "@/lib/prisma";

export default async function AdminBuyersPage() {
  const buyers = await prisma.user.findMany({
    where: { role: "BUYER" },
    include: { buyerProfile: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <AppTopbar title="Buyers" />
      <div className="p-6">
        <Table
          headers={["Buyer", "Business", "GSTIN", "State", "Status", "Detail"]}
          rows={buyers.map((buyer) => [
            buyer.name,
            buyer.buyerProfile?.businessName,
            buyer.buyerProfile?.gstin,
            buyer.buyerProfile?.state,
            buyer.status,
            <Link key={buyer.id} href={`/admin/buyers/${buyer.id}`} className="text-primary">View</Link>
          ])}
        />
      </div>
    </>
  );
}
