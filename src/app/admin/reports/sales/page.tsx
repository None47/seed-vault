import { AppTopbar } from "@/components/shared/AppTopbar";
import { ReportsCharts } from "@/components/admin/ReportsCharts";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function SalesReportsPage() {
  const [orders, buyers, products] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: true,
        buyer: { include: { buyerProfile: true } }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.user.findMany({ where: { role: "BUYER" }, include: { orders: true, buyerProfile: true } }),
    prisma.product.findMany({ include: { orderItems: true } })
  ]);

  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  const repeatBuyers = buyers.filter((buyer) => buyer.orders.length > 1).length;
  const revenueMap = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const topProducts = products
    .map((product) => ({
      label: product.name,
      value: product.orderItems.reduce((sum, item) => sum + item.total, 0)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
  const categoryMap = new Map<string, number>();

  orders.forEach((order) => {
    const label = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(order.createdAt);
    revenueMap.set(label, (revenueMap.get(label) || 0) + order.total);
    statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
  });

  products.forEach((product) => {
    categoryMap.set(
      product.category,
      (categoryMap.get(product.category) || 0) + product.orderItems.reduce((sum, item) => sum + item.total, 0)
    );
  });

  return (
    <>
      <AppTopbar title="Sales Reports" />
      <div className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-6">
          {[
            ["Total Revenue", formatCurrency(revenue)],
            ["Total Orders", orders.length],
            ["Avg Order Value", formatCurrency(orders.length ? revenue / orders.length : 0)],
            ["Unique Buyers", buyers.length],
            ["New Buyers", buyers.filter((buyer) => buyer.orders.length === 0).length],
            ["Repeat Buyers", repeatBuyers]
          ].map(([label, value]) => (
            <div key={label} className="card p-5">
              <p className="text-sm text-[var(--ink-muted)]">{label}</p>
              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
        <ReportsCharts
          categorySales={Array.from(categoryMap.entries()).map(([label, value]) => ({ label, value }))}
          revenueTrend={Array.from(revenueMap.entries()).map(([label, revenue]) => ({ label, revenue }))}
          statusBreakdown={Array.from(statusMap.entries()).map(([label, value]) => ({ label, value }))}
          topProducts={topProducts}
        />
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)] text-left">
              <tr>
                {["Date", "Order #", "Buyer", "Items", "Subtotal", "GST", "Total", "Status"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-[color:var(--border)]">
                  <td className="px-4 py-3">{new Date(order.createdAt).toLocaleDateString("en-GB")}</td>
                  <td className="px-4 py-3">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.buyer.buyerProfile?.businessName || order.buyer.name}</td>
                  <td className="px-4 py-3">{order.items.length}</td>
                  <td className="px-4 py-3">{formatCurrency(order.subtotal)}</td>
                  <td className="px-4 py-3">{formatCurrency(order.gstAmount)}</td>
                  <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3">{order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
