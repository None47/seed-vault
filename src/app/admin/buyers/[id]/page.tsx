import Link from "next/link";
import { notFound } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { AdminBuyerDetailClient } from "@/components/admin/AdminBuyerDetailClient";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminBuyerDetailPage({ params }: { params: { id: string } }) {
  const buyer = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      buyerProfile: true,
      documents: true,
      orders: { orderBy: { createdAt: "desc" }, take: 10 },
      creditTransactions: { orderBy: { createdAt: "desc" }, take: 20 }
    }
  });
  if (!buyer) notFound();

  const serialized = {
    ...buyer,
    createdAt: buyer.createdAt.toISOString(),
    updatedAt: buyer.updatedAt.toISOString(),
    buyerProfile: buyer.buyerProfile ? {
      ...buyer.buyerProfile,
      approvedAt: buyer.buyerProfile.approvedAt?.toISOString() ?? null
    } : null,
    orders: buyer.orders.map(o => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
      expectedDelivery: o.expectedDelivery?.toISOString() ?? null,
      deliveredAt: o.deliveredAt?.toISOString() ?? null
    })),
    creditTransactions: buyer.creditTransactions.map(t => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
      dueDate: t.dueDate?.toISOString() ?? null,
      paidAt: t.paidAt?.toISOString() ?? null
    }))
  };

  return (
    <>
      <AppTopbar title={`Buyer: ${buyer.name}`} />
      <div className="p-6">
        <AdminBuyerDetailClient buyer={serialized as any} />
      </div>
    </>
  );
}
