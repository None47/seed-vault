type ProductSummary = {
  id: string;
  name: string;
  stockQty: number;
  lowStockAlert: number;
};

export function StockAlert({ count, products = [] }: { count: number; products?: ProductSummary[] }) {
  return (
    <div className="rounded-2xl border border-[rgba(245,158,11,0.25)] bg-[rgba(245,158,11,0.08)] p-4 text-sm text-[var(--ink-soft)]">
      <p>🟡 {count} products are below the low stock threshold.</p>
      {products.length ? (
        <div className="mt-3 space-y-2">
          {products.slice(0, 3).map((product) => (
            <div key={product.id} className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2">
              <span>{product.name}</span>
              <span className="text-xs text-[var(--ink-muted)]">
                {product.stockQty} left / threshold {product.lowStockAlert}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
