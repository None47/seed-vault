import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { AdminCreditClient } from "@/components/admin/AdminCreditClient";
import { prisma } from "@/lib/prisma";

export default async function AdminCreditPage() {
  const buyers = await prisma.user.findMany({
    where: { role: "BUYER", status: "ACTIVE" },
    include: {
      buyerProfile: true,
      creditTransactions: {
        where: { status: { in: ["OVERDUE", "DUE"] } },
        orderBy: { dueDate: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  const serialized = buyers.map(b => ({
    ...b,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    buyerProfile: b.buyerProfile ? {
      ...b.buyerProfile,
      approvedAt: b.buyerProfile.approvedAt?.toISOString() ?? null
    } : null,
    creditTransactions: b.creditTransactions.map(t => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
      dueDate: t.dueDate?.toISOString() ?? null,
      paidAt: t.paidAt?.toISOString() ?? null
    }))
  }));

  return (
    <>
      <AppTopbar title="Credit Management" />
      <div className="p-6">
        <AdminCreditClient buyers={serialized as any} />
      </div>
    </>
  );
}
