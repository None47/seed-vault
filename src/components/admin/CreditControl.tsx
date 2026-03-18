export function CreditControl({ used, limit }: { used: number; limit: number }) {
  const available = limit - used;
  return (
    <div className="rounded-2xl bg-[var(--bg-alt)] p-4 text-sm">
      <p>Credit limit: ₹{new Intl.NumberFormat("en-IN").format(limit)}</p>
      <p>Used: ₹{new Intl.NumberFormat("en-IN").format(used)}</p>
      <p>Available: ₹{new Intl.NumberFormat("en-IN").format(Math.max(available, 0))}</p>
    </div>
  );
}
