import { formatCurrency } from "@/lib/utils";

export function CreditMeter({ limit, used }: { limit: number; used: number }) {
  const percentage = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const available = Math.max(limit - used, 0);
  const tone = percentage > 80 ? "bg-red-500" : percentage >= 60 ? "bg-yellow-500" : "bg-[var(--success)]";

  return (
    <div className="card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[var(--ink)]">Credit Account</p>
          <p className="mt-2 font-display text-4xl text-[var(--primary)]">{formatCurrency(used)}</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{percentage}% utilization</p>
        </div>
        <p className="text-right text-sm text-[var(--ink-muted)]">Approved credit line</p>
      </div>
      <div className="mt-5 h-3 rounded-full bg-[var(--bg-alt)]">
        <div className={`h-3 rounded-full ${tone}`} style={{ width: `${percentage}%` }} />
      </div>
      <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
        <p>Used: <span className="font-medium">{formatCurrency(used)}</span></p>
        <p>Available: <span className="font-medium text-[var(--success)]">{formatCurrency(available)}</span></p>
        <p>Limit: <span className="font-medium">{formatCurrency(limit)}</span></p>
      </div>
      {percentage > 80 ? <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">⚠ You've used 80% of your credit limit</p> : null}
    </div>
  );
}
