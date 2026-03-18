import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { KYCStatusCard } from "@/components/buyer/KYCStatusCard";
import { CreditMeter } from "@/components/buyer/CreditMeter";
import { ProductCard } from "@/components/buyer/ProductCard";
import { Table } from "@/components/ui/Table";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { ReorderButton } from "@/components/buyer/ReorderButton";

export default async function DashboardHome() {
  const { buyer } = await requireBuyer();

  if (buyer.status !== "ACTIVE") {
    return (
      <>
        <AppTopbar title="Buyer Dashboard" />
        <div className="p-6">
          <KYCStatusCard approvedAt={buyer.buyerProfile?.approvedAt} rejectionReason={buyer.buyerProfile?.kycNotes} status={buyer.status} submittedAt={buyer.createdAt} />
        </div>
      </>
    );
  }

  const [recentOrders, featuredProducts, lastOrderedProducts, templates] = await Promise.all([
    prisma.order.findMany({
      where: { buyerId: buyer.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { items: true }
    }),
    prisma.product.findMany({
      where: { isFeatured: true, isActive: true },
      take: 4
    }),
    prisma.orderItem.findMany({
      where: { order: { buyerId: buyer.id } },
      include: { product: true },
      orderBy: { order: { createdAt: "desc" } },
      take: 6
    }),
    prisma.orderTemplate.findMany({
      where: { buyerId: buyer.id },
      include: { items: true },
      take: 4,
      orderBy: { updatedAt: "desc" }
    })
  ]);

  return (
    <>
      <AppTopbar title="Overview" />
      <div className="space-y-8 p-6">
        <div className="rounded-xl bg-[var(--primary-light)] px-6 py-4">
          <p className="text-sm text-[var(--primary)]">Good morning, {buyer.buyerProfile?.businessName} 👋</p>
          <p className="mt-1 text-sm text-[var(--primary-mid)]">Your account is verified and active.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-4">
            {[
              ["Total Orders", recentOrders.length],
              ["Pending Orders", recentOrders.filter((item) => item.status !== "DELIVERED").length],
              ["Credit Available", `₹${new Intl.NumberFormat("en-IN").format((buyer.buyerProfile?.creditLimit || 0) - (buyer.buyerProfile?.creditUsed || 0))}`],
              ["Month Spend", formatCurrency(recentOrders.reduce((sum, order) => sum + order.total, 0))]
            ].map((item) => (
              <div key={item[0]} className="card p-5">
                <p className="text-sm text-[var(--ink-muted)]">{item[0]}</p>
                <p className="mt-3 font-display text-4xl">{item[1]}</p>
              </div>
            ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="card p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-3xl">Recent orders</h2>
              <Link className="text-sm font-medium text-[var(--primary)]" href="/dashboard/orders">
                View all →
              </Link>
            </div>
            <Table
              headers={["Order #", "Date", "Items", "Total", "Status"]}
              rows={recentOrders.map((order) => [
                order.orderNumber,
                new Date(order.createdAt).toLocaleDateString("en-GB"),
                order.items.length,
                formatCurrency(order.total),
                <div key={order.id} className="flex items-center gap-3">
                  <Link href={`/dashboard/orders/${order.id}`} className="text-primary">View</Link>
                  <ReorderButton compact orderId={order.id} />
                </div>
              ])}
            />
          </div>
          <div className="space-y-6">
            <CreditMeter limit={buyer.buyerProfile?.creditLimit || 0} used={buyer.buyerProfile?.creditUsed || 0} />
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl">Saved Orders</h3>
                <Link className="text-sm font-medium text-[var(--primary)]" href="/dashboard/cart">Create from cart</Link>
              </div>
              <div className="mt-4 space-y-3">
                {templates.length ? templates.map((template) => (
                  <div key={template.id} className="rounded-xl bg-[var(--bg-alt)] p-4">
                    <p className="text-sm font-semibold">{template.name}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{template.items.length} line items</p>
                  </div>
                )) : <p className="text-sm text-[var(--ink-muted)]">Save your cart as reusable monthly or seasonal orders.</p>}
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl">Buy Again</h3>
                <Link className="text-sm font-medium text-[var(--primary)]" href="/dashboard/orders">Order history</Link>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {lastOrderedProducts.length ? lastOrderedProducts.map((item) => (
                  <div key={`${item.orderId}-${item.productId}`} className="rounded-xl border border-[color:var(--border)] p-4">
                    <p className="text-sm font-semibold">{item.productName}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">Last ordered: {item.qty} {item.unit}</p>
                    <Link className="mt-3 inline-block text-sm font-medium text-[var(--primary)]" href={`/dashboard/product/${item.productId}`}>
                      View Product →
                    </Link>
                  </div>
                )) : <p className="text-sm text-[var(--ink-muted)]">Your repeat-purchase shortcuts will appear here.</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
