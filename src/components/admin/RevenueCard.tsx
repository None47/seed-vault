import { formatCurrency } from "@/lib/utils";

export function RevenueCard({ label, value, trend }: { label: string; value: number; trend?: string }) {
  return (
    <div className="card-shell p-5">
      <p className="text-sm text-[var(--ink-muted)]">{label}</p>
      <p className="price mt-3 text-4xl">{formatCurrency(value)}</p>
      {trend && <p className="mt-2 text-xs text-success">{trend}</p>}
    </div>
  );
}
