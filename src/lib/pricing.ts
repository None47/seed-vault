type BulkTier = { minQty: number; maxQty: number; price: number };

export function calculatePrice(product: { pricePerUnit: number; gstRate: number; bulkPricing: unknown }, qty: number) {
  let price = product.pricePerUnit;
  let tier: BulkTier | null = null;

  if (product.bulkPricing && Array.isArray(product.bulkPricing)) {
    const match = (product.bulkPricing as BulkTier[]).find((entry) => qty >= entry.minQty && qty <= entry.maxQty);
    if (match) {
      price = match.price;
      tier = match;
    }
  }

  const subtotal = qty * price;
  const gstAmount = subtotal * (product.gstRate / 100);
  return { pricePerUnit: price, subtotal, gstAmount, total: subtotal + gstAmount, tier };
}
