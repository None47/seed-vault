import Link from "next/link";
import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProductCard } from "@/components/buyer/ProductCard";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";

export default async function WishlistPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");

  const wishlist = await prisma.wishlist.findUnique({
    where: { buyerId: buyer.id }
  });

  const products = wishlist?.productIds?.length
    ? await prisma.product.findMany({ where: { id: { in: wishlist.productIds } } })
    : [];

  return (
    <>
      <AppTopbar title="Wishlist" />
      <div className="space-y-6 p-6">
        <div className="card p-6">
          <h2 className="text-3xl">Saved for later</h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">Keep a shortlist of seeds you want to watch or reorder next season.</p>
          <div className="mt-4 flex gap-3">
            <Link className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white" href="/dashboard/shop">
              Add more products
            </Link>
            <Link className="rounded-lg border border-[color:var(--border-strong)] px-4 py-2 text-sm font-medium" href="/dashboard/cart">
              Add all to cart
            </Link>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.length ? products.map((product) => <ProductCard key={product.id} product={product} />) : (
            <div className="card col-span-full p-10 text-center text-sm text-[var(--ink-muted)]">
              No saved products yet. Browse the catalogue and save seasonal SKUs here.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
