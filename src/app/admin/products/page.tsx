import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminProductsPage({
  searchParams
}: {
  searchParams?: Record<string, string | undefined>;
}) {
  const q = searchParams?.q || "";
  const category = searchParams?.category || "";
  const stock = searchParams?.stock || "";

  const products = await prisma.product.findMany({
    where: {
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { variety: { contains: q, mode: "insensitive" } }] } : {}),
      ...(category ? { category } : {}),
      ...(stock === "low" ? { stockQty: { gt: 0, lt: prisma.product.fields.lowStockAlert as any } } : {}),
      ...(stock === "out" ? { stockQty: { lte: 0 } } : {}),
    },
    orderBy: { createdAt: "desc" }
  });

  const categories = await prisma.product.findMany({
    select: { category: true },
    distinct: ["category"]
  });

  return (
    <>
      <AppTopbar title="Products" actionHref="/admin/products/new" actionLabel="+ Add Product" />
      <div className="p-6 space-y-5">
        {/* Filters */}
        <form className="flex flex-wrap gap-3" method="GET" action="/admin/products">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search products…"
            className="h-10 rounded-lg border border-[color:var(--border-strong)] bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          <select
            name="category"
            defaultValue={category}
            className="h-10 rounded-lg border border-[color:var(--border-strong)] bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>{c.category}</option>
            ))}
          </select>
          <select
            name="stock"
            defaultValue={stock}
            className="h-10 rounded-lg border border-[color:var(--border-strong)] bg-white px-3 text-sm"
          >
            <option value="">All Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
          <button type="submit" className="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm text-white font-medium">
            Search
          </button>
          {(q || category || stock) && (
            <Link href="/admin/products" className="flex h-10 items-center rounded-lg border px-4 text-sm text-[var(--ink-muted)]">
              Clear
            </Link>
          )}
        </form>

        <p className="text-sm text-[var(--ink-muted)]">{products.length} products found</p>

        {/* Product Grid */}
        <div className="overflow-hidden rounded-xl border border-[color:var(--border)] bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)]">
              <tr>
                {["Product", "Category", "MRP", "Selling Price", "Unit", "Stock", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stockPct = product.lowStockAlert > 0 ? (product.stockQty / (product.lowStockAlert * 5)) * 100 : 100;
                const stockStatus = product.stockQty <= 0 ? "out" : product.stockQty < product.lowStockAlert ? "low" : "ok";
                return (
                  <tr key={product.id} className="border-t border-[color:var(--border)] hover:bg-[var(--bg)]">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{product.variety}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-1 text-xs font-medium text-[var(--primary)]">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-muted)] line-through text-xs">{formatCurrency(product.mrp)}</td>
                    <td className="px-4 py-3 font-medium text-[var(--primary)]">{formatCurrency(product.pricePerUnit)}/{product.unit}</td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">{product.unit}</td>
                    <td className="px-4 py-3">
                      <div className="min-w-[100px]">
                        <div className="flex items-center justify-between text-xs">
                          <span className={stockStatus === "out" ? "text-red-600 font-semibold" : stockStatus === "low" ? "text-amber-600 font-semibold" : "text-green-600"}>
                            {product.stockQty} {product.unit}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--bg-alt)]">
                          <div
                            className={`h-1.5 rounded-full ${stockStatus === "out" ? "bg-red-500" : stockStatus === "low" ? "bg-amber-400" : "bg-green-500"}`}
                            style={{ width: `${Math.min(100, Math.max(0, stockPct))}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {product.isActive ? "Active" : "Draft"}
                      </span>
                      {product.isFeatured && (
                        <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Featured</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="rounded-lg border border-[color:var(--border-strong)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-alt)] transition-colors"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center text-[var(--ink-muted)]">
                    No products found. <Link href="/admin/products/new" className="text-primary">Add one →</Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
