import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminInventoryPage({
  searchParams
}: {
  searchParams?: Record<string, string | undefined>;
}) {
  const stockFilter = searchParams?.stock || "";

  const products = await prisma.product.findMany({
    where: {
      ...(stockFilter === "low" ? { stockQty: { gt: 0, lt: 100 } } : {}),
      ...(stockFilter === "out" ? { stockQty: { lte: 0 } } : {}),
    },
    orderBy: [{ stockQty: "asc" }, { name: "asc" }]
  });

  const totalValue = products.reduce((sum, p) => sum + p.stockQty * p.pricePerUnit, 0);
  const lowStock = products.filter((p) => p.stockQty > 0 && p.stockQty < p.lowStockAlert).length;
  const outOfStock = products.filter((p) => p.stockQty <= 0).length;

  return (
    <>
      <AppTopbar title="Inventory" />
      <div className="space-y-6 p-6">
        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["Total Products", products.length, ""],
            ["Low Stock", lowStock, "text-amber-600"],
            ["Out of Stock", outOfStock, "text-red-600"],
            ["Stock Value", formatCurrency(totalValue), "text-[var(--primary)]"]
          ].map(([label, value, color]) => (
            <div key={label as string} className="card p-5">
              <p className="text-sm text-[var(--ink-muted)]">{label}</p>
              <p className={`mt-3 font-display text-3xl ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2">
          {[
            ["", "All Products"],
            ["low", "Low Stock"],
            ["out", "Out of Stock"]
          ].map(([val, label]) => (
            <Link
              key={val}
              href={val ? `/admin/inventory?stock=${val}` : "/admin/inventory"}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${stockFilter === val ? "bg-[var(--primary)] text-white" : "border border-[color:var(--border-strong)] hover:bg-[var(--bg-alt)]"}`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Inventory Table */}
        <div className="overflow-hidden rounded-xl border border-[color:var(--border)] bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)]">
              <tr>
                {["Product", "Category", "Stock Qty", "Unit", "Threshold", "Stock Value", "Status", "Edit"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stockStatus = product.stockQty <= 0 ? "out" : product.stockQty < product.lowStockAlert ? "low" : "ok";
                const pct = Math.min(100, (product.stockQty / (product.lowStockAlert * 3)) * 100);
                return (
                  <tr key={product.id} className="border-t border-[color:var(--border)] hover:bg-[var(--bg)]">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{product.variety}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">{product.category}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className={`font-semibold ${stockStatus === "out" ? "text-red-600" : stockStatus === "low" ? "text-amber-600" : "text-green-600"}`}>
                          {product.stockQty}
                        </p>
                        <div className="mt-1 h-1.5 w-24 rounded-full bg-[var(--bg-alt)]">
                          <div
                            className={`h-1.5 rounded-full ${stockStatus === "out" ? "bg-red-500" : stockStatus === "low" ? "bg-amber-400" : "bg-green-500"}`}
                            style={{ width: `${Math.max(0, pct)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">{product.unit}</td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">{product.lowStockAlert}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(product.stockQty * product.pricePerUnit)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${stockStatus === "out" ? "bg-red-100 text-red-700" : stockStatus === "low" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                        {stockStatus === "out" ? "Out of Stock" : stockStatus === "low" ? "Low Stock" : "In Stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="rounded-lg border border-[color:var(--border-strong)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-alt)]"
                      >
                        Update Stock
                      </Link>
                    </td>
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
