import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProductCard } from "@/components/buyer/ProductCard";
import { StockAlertButton } from "@/components/buyer/StockAlertButton";
import { WishlistButton } from "@/components/buyer/WishlistButton";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function BuyerProductDetail({ params }: { params: { id: string } }) {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: {
      variants: true,
      certificates: true
    }
  });
  if (!product) notFound();
  const relatedProducts = await prisma.product.findMany({
    where: { category: product.category, id: { not: product.id }, isActive: true },
    take: 3
  });

  return (
    <>
      <AppTopbar title="Product Detail" />
      <div className="grid gap-10 p-6 lg:grid-cols-2">
        <div className="card-shell p-6">
          <div className="relative h-[440px] rounded-2xl bg-[var(--bg-alt)]" style={{ backgroundImage: `url(${product.images[0] || ""})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <div className="absolute right-4 top-4">
              <WishlistButton productId={product.id} />
            </div>
          </div>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-primary">{product.category}</p>
          <h1 className="mt-3 font-display text-5xl">{product.name}</h1>
          <p className="mt-2 text-lg text-[var(--ink-muted)]">{product.variety}</p>
          <div className="mt-8">
            <p className="text-sm text-[var(--ink-muted)] line-through">{formatCurrency(product.mrp)}</p>
            <p className="price text-5xl text-primary">{formatCurrency(product.pricePerUnit)}/{product.unit}</p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">+ GST @{product.gstRate}% = {formatCurrency(product.pricePerUnit * (1 + product.gstRate / 100))}</p>
          </div>
          <div className="mt-8 rounded-2xl bg-white p-6">
            <p className="font-medium">Bulk pricing</p>
            <div className="mt-4 space-y-3 text-sm">
              {(Array.isArray(product.bulkPricing) ? product.bulkPricing : []).map((tier: any) => (
                <div key={`${tier.minQty}-${tier.maxQty}`} className="flex justify-between">
                  <span>{tier.minQty} - {tier.maxQty}</span>
                  <span>{formatCurrency(tier.price)}/{product.unit}</span>
                </div>
              ))}
            </div>
          </div>
          {product.variants.length ? (
            <div className="mt-8 rounded-2xl bg-white p-6">
              <p className="font-medium">Available pack sizes</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {product.variants.filter((variant) => variant.isActive).map((variant) => (
                  <div key={variant.id} className="rounded-xl border border-[color:var(--border)] px-4 py-3 text-sm">
                    <p className="font-semibold">{variant.packSize} {variant.packUnit}</p>
                    <p className="mt-1 text-[var(--primary)]">{formatCurrency(variant.pricePerPack)}</p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">SKU {variant.sku} · Stock {variant.stock}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-8 flex gap-3">
            <Link href="/dashboard/cart" className="rounded-lg bg-primary px-6 py-4 text-white">Add to Cart</Link>
            {product.stockQty > 0 ? (
              <Link href="/dashboard/checkout" className="rounded-lg border border-[color:var(--border-strong)] px-6 py-4">Buy Now</Link>
            ) : (
              <StockAlertButton productId={product.id} />
            )}
          </div>
          <div className="mt-8 rounded-2xl bg-white p-6">
            <p className="font-medium">HSN: {product.hsnCode} · GST: {product.gstRate}%</p>
            <p className="mt-4 text-[var(--ink-soft)]">{product.description}</p>
            {product.certificates.length ? (
              <div className="mt-6">
                <p className="text-sm font-semibold">Certificates</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.certificates.map((certificate) => (
                    <a key={certificate.id} className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-semibold text-[var(--primary)]" href={certificate.fileUrl} rel="noreferrer" target="_blank">
                      {certificate.name}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div className="p-6 pt-0">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-3xl">Frequently ordered together</h2>
          <span className="text-sm text-[var(--ink-muted)]">Similar category products</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {relatedProducts.map((relatedProduct) => (
            <ProductCard key={relatedProduct.id} product={relatedProduct} />
          ))}
        </div>
      </div>
    </>
  );
}
