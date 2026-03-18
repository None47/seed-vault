"use client";

type Tier = { minQty: number; maxQty: number; price: number };

export function BulkPricingTable({ tiers, onChange }: { tiers: Tier[]; onChange: (tiers: Tier[]) => void }) {
  return (
    <div className="space-y-3">
      {tiers.map((tier, index) => (
        <div key={index} className="grid gap-3 md:grid-cols-4">
          <input type="number" value={tier.minQty} onChange={(event) => onChange(tiers.map((item, i) => (i === index ? { ...item, minQty: Number(event.target.value) } : item)))} placeholder="Min Qty" />
          <input type="number" value={tier.maxQty} onChange={(event) => onChange(tiers.map((item, i) => (i === index ? { ...item, maxQty: Number(event.target.value) } : item)))} placeholder="Max Qty" />
          <input type="number" value={tier.price} onChange={(event) => onChange(tiers.map((item, i) => (i === index ? { ...item, price: Number(event.target.value) } : item)))} placeholder="Price per unit" />
          <button className="rounded-lg border border-[color:var(--border)]" onClick={() => onChange(tiers.filter((_, i) => i !== index))} type="button">
            Remove
          </button>
        </div>
      ))}
      <button className="rounded-lg bg-primary px-4 py-2 text-sm text-white" onClick={() => onChange([...tiers, { minQty: 0, maxQty: 0, price: 0 }])} type="button">
        Add Tier
      </button>
    </div>
  );
}
