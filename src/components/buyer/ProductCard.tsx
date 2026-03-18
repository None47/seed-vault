import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";
import { WishlistButton } from "@/components/buyer/WishlistButton";

export function ProductCard({ product, hrefPrefix = "/dashboard/product", ctaLabel = "Quick Add +" }: { product: any; hrefPrefix?: string; ctaLabel?: string }) {
  const inclusivePrice = product.pricePerUnit + product.pricePerUnit * (product.gstRate / 100);
  const stockLabel =
    product.stockQty > product.lowStockAlert ? "In Stock" : product.stockQty > 0 ? `Low (${product.stockQty})` : "Out";
  const stockTone =
    product.stockQty > product.lowStockAlert ? "bg-green-50 text-green-700" : product.stockQty > 0 ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-700";

  return (
    <div className="card overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-md)]">
      <div className="relative h-44 bg-[var(--bg-alt)]" style={{ backgroundImage: `url(${product.images?.[0] || ""})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)]">{product.category}</span>
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${stockTone}`}>{stockLabel}</span>
        <div className="absolute bottom-3 right-3">
          <WishlistButton productId={product.id} />
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div>
          <h3 className="font-display text-[28px]">{product.name}</h3>
          <p className="text-[12.5px] text-[var(--ink-muted)]">{product.variety}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {product.certifications?.map((cert: string) => (
            <span key={cert} className="rounded-full bg-[var(--primary-light)] px-2 py-0.5 text-[10px] font-semibold text-[var(--primary)]">
              {cert}
            </span>
          ))}
        </div>
        <div>
          <p className="text-sm text-[var(--ink-muted)] line-through">{formatCurrency(product.mrp)}</p>
          <p className="price text-2xl text-[var(--primary)]">
            {formatCurrency(product.pricePerUnit)}/{product.unit}
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            +GST @{product.gstRate}% = {formatCurrency(inclusivePrice)}
          </p>
          <p className="mt-2 text-xs text-[var(--ink-muted)]">Min. order: {product.minOrderQty} {product.unit.toLowerCase()}</p>
        </div>
        <div className="flex gap-3">
          <Link className="flex-1" href={`${hrefPrefix}/${product.id}`}>
            <Button className="w-full" size="sm" variant="ghost">
              View Details
            </Button>
          </Link>
          <Button className="flex-1" disabled={product.stockQty <= 0} size="sm">
            {ctaLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
