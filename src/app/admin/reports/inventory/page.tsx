import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function InventoryReportsPage() {
  const products = await prisma.product.findMany({
    include: { orderItems: true },
    orderBy: { stockQty: "asc" }
  });

  const totalValue = products.reduce((sum, product) => sum + product.stockQty * product.pricePerUnit, 0);

  return (
    <>
      <AppTopbar title="Inventory Reports" />
      <div className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-5">
          {[
            ["Total SKUs", products.length],
            ["In Stock", products.filter((product) => product.stockQty > 0).length],
            ["Low Stock", products.filter((product) => product.stockQty > 0 && product.stockQty < product.lowStockAlert).length],
            ["Out of Stock", products.filter((product) => product.stockQty <= 0).length],
            ["Stock Value", formatCurrency(totalValue)]
          ].map(([label, value]) => (
            <div key={label} className="card p-5">
              <p className="text-sm text-[var(--ink-muted)]">{label}</p>
              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)] text-left">
              <tr>
                {["Product", "Category", "Stock", "Avg Sale/Month", "Months Remaining", "Restock Recommended"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const totalSold = product.orderItems.reduce((sum, item) => sum + item.qty, 0);
                const avgSale = totalSold / 6 || 0;
                const monthsRemaining = avgSale > 0 ? product.stockQty / avgSale : null;
                const recommendation = monthsRemaining === null ? "Monitor" : monthsRemaining < 1 ? "Immediate" : monthsRemaining < 3 ? "This month" : "Healthy";
                return (
                  <tr key={product.id} className="border-t border-[color:var(--border)]">
                    <td className="px-4 py-3">{product.name}</td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3">{product.stockQty} {product.unit}</td>
                    <td className="px-4 py-3">{avgSale.toFixed(1)} {product.unit}</td>
                    <td className="px-4 py-3">{monthsRemaining ? monthsRemaining.toFixed(1) : "-"}</td>
                    <td className="px-4 py-3">{recommendation}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
