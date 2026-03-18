import Link from "next/link";
import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { formatCurrency } from "@/lib/utils";
import { ReorderButton } from "@/components/buyer/ReorderButton";

export default async function OrdersPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");
  const orders = await prisma.order.findMany({ where: { buyerId: buyer.id }, orderBy: { createdAt: "desc" } });

  return (
    <>
      <AppTopbar title="My Orders" />
      <div className="grid gap-5 p-6">
        {orders.map((order) => (
          <div key={order.id} className="card-shell p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium">{order.orderNumber}</p>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">{new Date(order.createdAt).toLocaleDateString("en-GB")} · {formatCurrency(order.total)}</p>
              </div>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={order.status} />
                <OrderStatusBadge status={order.paymentStatus} />
                <ReorderButton compact orderId={order.id} />
                <Link href={`/dashboard/orders/${order.id}`} className="text-primary">View Details</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
