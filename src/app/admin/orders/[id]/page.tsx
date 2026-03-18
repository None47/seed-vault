import { notFound } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { AdminOrderDetailClient } from "@/components/admin/AdminOrderDetailClient";
import { prisma } from "@/lib/prisma";

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      buyer: { include: { buyerProfile: true } },
      items: true
    }
  });
  if (!order) notFound();

  // Serialize dates for client component
  const serialized = {
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    expectedDelivery: order.expectedDelivery?.toISOString() ?? null,
    deliveredAt: order.deliveredAt?.toISOString() ?? null,
    buyer: {
      ...order.buyer,
      createdAt: order.buyer.createdAt.toISOString(),
      updatedAt: order.buyer.updatedAt.toISOString(),
    }
  };

  return (
    <>
      <AppTopbar title={`Order ${order.orderNumber}`} />
      <div className="p-6">
        <AdminOrderDetailClient order={serialized as any} />
      </div>
    </>
  );
}
