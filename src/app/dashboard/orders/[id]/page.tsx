import { notFound, redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { OrderTimeline } from "@/components/buyer/OrderTimeline";
import { CartTable } from "@/components/buyer/CartTable";
import { GSTBreakup } from "@/components/buyer/GSTBreakup";
import { InvoiceDownload } from "@/components/buyer/InvoiceDownload";
import { ReorderButton } from "@/components/buyer/ReorderButton";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");
  const order = await prisma.order.findFirst({ where: { id: params.id, buyerId: buyer.id }, include: { items: true } });
  if (!order) notFound();

  return (
    <>
      <AppTopbar title="Order Detail" />
      <div className="space-y-6 p-6">
        <div className="card p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-4xl">Order {order.orderNumber}</h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">Date: {formatDate(order.createdAt)}</p>
            </div>
            <div className="flex gap-2">
              <span className="badge-active">{order.status}</span>
              <span className={order.paymentStatus === "PAID" ? "badge-active" : "badge-pending"}>{order.paymentStatus}</span>
            </div>
          </div>
          <div className="mt-8">
            <OrderTimeline status={order.status} timestamps={{ PENDING: order.createdAt, DISPATCHED: order.updatedAt, DELIVERED: order.deliveredAt }} />
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <div>
            <CartTable items={order.items} />
            <div className="mt-4">
              <GSTBreakup buyerState={order.deliveryState} delivery={order.deliveryCharge} discount={order.discount} gst={order.gstAmount} items={order.items} sellerState={process.env.SELLER_STATE} subtotal={order.subtotal} total={order.total} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="card p-5">
              <p className="font-medium text-[var(--ink)]">Delivery Address</p>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">{order.deliveryAddress}, {order.deliveryCity}, {order.deliveryState} {order.deliveryPincode}</p>
              {order.trackingNumber ? <p className="mt-4 text-sm text-[var(--primary)]">Tracking: {order.logisticsPartner} · {order.trackingNumber}</p> : null}
            </div>
            <div className="card p-5 text-sm">
              <div className="space-y-3">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
                <div className="flex justify-between"><span>GST</span><span>{formatCurrency(order.gstAmount)}</span></div>
                <div className="flex justify-between"><span>Delivery</span><span>{formatCurrency(order.deliveryCharge)}</span></div>
                <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(order.discount)}</span></div>
                <div className="flex justify-between border-t border-[color:var(--border)] pt-3 text-base font-semibold"><span>Total</span><span>{formatCurrency(order.total)}</span></div>
              </div>
              <p className="mt-4 text-xs text-[var(--ink-muted)]">Payment method: {order.paymentMethod || "Pending"}</p>
            </div>
            <InvoiceDownload orderId={order.id} />
            <ReorderButton orderId={order.id} />
          </div>
        </div>
      </div>
    </>
  );
}
