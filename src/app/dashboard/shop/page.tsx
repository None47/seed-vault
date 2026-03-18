import Link from "next/link";
import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProductCard } from "@/components/buyer/ProductCard";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { searchProducts } from "@/lib/search";
import { formatCurrency } from "@/lib/utils";

function normalizeListParam(value?: string) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default async function ShopPage({
  searchParams
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");

  const q = typeof searchParams?.q === "string" ? searchParams.q : "";
  const inStock = searchParams?.inStock === "true";
  const sortBy = typeof searchParams?.sortBy === "string" ? searchParams.sortBy : "newest";
  const selectedCategories = normalizeListParam(typeof searchParams?.category === "string" ? searchParams.category : "");

  const allProducts = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" }
  });

  const categories = Array.from(
    allProducts.reduce((map, product) => {
      map.set(product.category, (map.get(product.category) || 0) + 1);
      return map;
    }, new Map<string, number>())
  );

  let products = searchProducts(allProducts, q);
  products = products.filter((product) => {
    if (selectedCategories.length && !selectedCategories.includes(product.category)) return false;
    if (inStock && product.stockQty <= 0) return false;
    return true;
  });

  products = [...products].sort((a, b) => {
    switch (sortBy) {
      case "price_asc":
        return a.pricePerUnit - b.pricePerUnit;
      case "price_desc":
        return b.pricePerUnit - a.pricePerUnit;
      case "name_asc":
        return a.name.localeCompare(b.name);
      default:
        return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });

  const popularProducts = allProducts.filter((product) => product.isFeatured).slice(0, 3);

  return (
    <>
      <AppTopbar title="Shop Seeds" />
      <div className="space-y-6 p-6">
        <form action="/dashboard/shop" className="card flex h-16 items-center gap-3 rounded-xl px-5 shadow-sm">
          <span className="text-[var(--ink-muted)]">🔎</span>
          <input
            className="w-full border-0 bg-transparent p-0 shadow-none focus:ring-0"
            defaultValue={q}
            name="q"
            placeholder="Search seeds by name, variety, or category..."
          />
          <button className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white" type="submit">
            Search
          </button>
        </form>
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="card h-fit p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-medium">Filters</h2>
              <Link className="text-sm text-[var(--primary)]" href="/dashboard/shop">
                Clear all
              </Link>
            </div>
            <div className="mt-6 space-y-5 text-sm">
              <div>
                <p className="font-medium">Category</p>
                <div className="mt-3 space-y-2">
                  {categories.map(([category, count]) => {
                    const isSelected = selectedCategories.includes(category);
                    const nextCategories = isSelected
                      ? selectedCategories.filter((item) => item !== category)
                      : [...selectedCategories, category];
                    const href = `/dashboard/shop?${new URLSearchParams({
                      ...(q ? { q } : {}),
                      ...(inStock ? { inStock: "true" } : {}),
                      ...(nextCategories.length ? { category: nextCategories.join(",") } : {})
                    }).toString()}`;
                    return (
                      <Link key={category} className={`flex items-center justify-between rounded-lg px-3 py-2 ${isSelected ? "bg-[var(--primary-light)] text-[var(--primary)]" : "bg-[var(--bg-alt)] text-[var(--ink-soft)]"}`} href={href}>
                        <span>{category}</span>
                        <span>{count}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="font-medium">Sort By</p>
                <div className="mt-3 space-y-2">
                  {[
                    ["newest", "Newest"],
                    ["price_asc", "Price: Low to High"],
                    ["price_desc", "Price: High to Low"],
                    ["name_asc", "Name A-Z"]
                  ].map(([value, label]) => (
                    <Link
                      key={value}
                      className={`block rounded-lg px-3 py-2 ${sortBy === value ? "bg-[var(--primary-light)] text-[var(--primary)]" : "bg-[var(--bg-alt)] text-[var(--ink-soft)]"}`}
                      href={`/dashboard/shop?${new URLSearchParams({
                        ...(q ? { q } : {}),
                        ...(selectedCategories.length ? { category: selectedCategories.join(",") } : {}),
                        ...(inStock ? { inStock: "true" } : {}),
                        sortBy: value
                      }).toString()}`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                className={`flex items-center justify-between rounded-xl px-3 py-2 ${inStock ? "bg-[var(--primary-light)] text-[var(--primary)]" : "bg-[var(--bg-alt)]"}`}
                href={`/dashboard/shop?${new URLSearchParams({
                  ...(q ? { q } : {}),
                  ...(selectedCategories.length ? { category: selectedCategories.join(",") } : {}),
                  ...(sortBy ? { sortBy } : {}),
                  ...(inStock ? {} : { inStock: "true" })
                }).toString()}`}
              >
                <span>In Stock only</span>
                <span>{inStock ? "✓" : ""}</span>
              </Link>
              <div className="rounded-xl bg-[var(--bg-alt)] p-3 text-xs text-[var(--ink-muted)]">
                Pricing spans {formatCurrency(Math.min(...allProducts.map((item) => item.pricePerUnit)))} to{" "}
                {formatCurrency(Math.max(...allProducts.map((item) => item.pricePerUnit)))}
              </div>
            </div>
          </aside>
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--ink-muted)]">{products.length} products found</p>
              {q ? <p className="text-sm text-[var(--ink-muted)]">Results for “{q}”</p> : null}
            </div>
            {products.length ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="card p-10 text-center">
                <h3 className="text-3xl">No matching products</h3>
                <p className="mt-3 text-sm text-[var(--ink-muted)]">
                  Try clearing filters, broadening your search, or checking the spelling.
                </p>
                <div className="mt-8">
                  <p className="text-sm font-semibold">Popular products</p>
                  <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {popularProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
