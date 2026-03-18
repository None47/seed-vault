import { AppTopbar } from "@/components/shared/AppTopbar";
import { ReportsCharts } from "@/components/admin/ReportsCharts";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function ReportsPage() {
  const [revenue, orderCount, newBuyers, topProducts, categorySales, allOrders] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "BUYER" } }),
    prisma.orderItem.groupBy({ by: ["productName"], _sum: { qty: true }, orderBy: { _sum: { qty: "desc" } }, take: 5 }),
    prisma.orderItem.groupBy({ by: ["productId"], _sum: { total: true } }),
    prisma.order.findMany({ select: { createdAt: true, total: true, status: true } })
  ]);

  const productMap = new Map(
    (
      await prisma.product.findMany({
        select: { id: true, category: true }
      })
    ).map((product) => [product.id, product.category])
  );

  const revenueByMonth = new Map<string, number>();
  const statusMap = new Map<string, number>();
  const categoryMap = new Map<string, number>();

  allOrders.forEach((order) => {
    const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(order.createdAt);
    revenueByMonth.set(monthLabel, (revenueByMonth.get(monthLabel) || 0) + order.total);
    statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
  });

  categorySales.forEach((row) => {
    const category = productMap.get(row.productId) || "Other";
    categoryMap.set(category, (categoryMap.get(category) || 0) + (row._sum.total || 0));
  });

  const revenueTrend = Array.from(revenueByMonth.entries()).map(([label, value]) => ({ label, revenue: Number(value.toFixed(2)) }));
  const statusBreakdown = Array.from(statusMap.entries()).map(([label, value]) => ({ label, value }));
  const topProductsChart = topProducts.map((item) => ({ label: item.productName, value: item._sum.qty || 0 }));
  const categorySalesChart = Array.from(categoryMap.entries()).map(([label, value]) => ({ label, value: Number(value.toFixed(2)) }));

  return (
    <>
      <AppTopbar title="Reports" />
      <div className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-4">
          {[
            ["Revenue", formatCurrency(revenue._sum.total || 0)],
            ["Orders", orderCount],
            ["Avg Order Value", formatCurrency(orderCount ? (revenue._sum.total || 0) / orderCount : 0)],
            ["New Buyers", newBuyers]
          ].map((item) => (
            <div key={item[0]} className="card-shell p-5">
              <p className="text-sm text-[var(--ink-muted)]">{item[0]}</p>
              <p className="font-display mt-3 text-4xl">{item[1]}</p>
            </div>
          ))}
        </div>
        <ReportsCharts revenueTrend={revenueTrend} statusBreakdown={statusBreakdown} topProducts={topProductsChart} categorySales={categorySalesChart} />
      </div>
    </>
  );
}
