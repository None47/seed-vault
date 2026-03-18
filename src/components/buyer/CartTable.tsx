import { formatCurrency } from "@/lib/utils";

export function CartTable({ items }: { items: any[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const product = item.product || item;
        const gstRate = product.gstRate || item.gstRate || 0;
        const lineTotal = item.total || item.qty * item.pricePerUnit * (1 + gstRate / 100);
        const belowMoq = product.minOrderQty ? item.qty < product.minOrderQty : false;

        return (
          <div key={item.id || `${product.name}-${item.qty}`} className="card p-5">
            <div className="flex gap-4">
              <div className="h-14 w-14 rounded-lg bg-[var(--bg-alt)]" style={{ backgroundImage: `url(${product.images?.[0] || ""})`, backgroundSize: "cover", backgroundPosition: "center" }} />
              <div className="flex-1">
                <p className="text-[15px] font-semibold text-[var(--ink)]">{product.name || item.productName}</p>
                <p className="text-[13px] text-[var(--ink-muted)]">{product.variety || item.variety}</p>
                <p className="mt-1 text-sm text-[var(--primary)]">{formatCurrency(item.pricePerUnit)}/{product.unit || item.unit}</p>
              </div>
              <div className="min-w-[132px] text-right">
                <div className="inline-flex items-center rounded-lg border border-[color:var(--border)] px-4 py-2 text-sm">
                  <span>-</span>
                  <span className="mx-3 min-w-10 text-center">{item.qty}</span>
                  <span>+</span>
                </div>
                <p className="mt-3 text-base font-semibold text-[var(--ink)]">{formatCurrency(lineTotal)}</p>
              </div>
            </div>
            {belowMoq ? (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                ⚠ Minimum order is {product.minOrderQty} {String(product.unit || item.unit).toLowerCase()}. Add {product.minOrderQty - item.qty} more.
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
