import { formatDate } from "@/lib/utils";

const steps = ["PENDING", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED"] as const;
const labels = {
  PENDING: "Order Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered"
} as const;

export function OrderTimeline({
  status,
  timestamps = {}
}: {
  status: string;
  timestamps?: Partial<Record<(typeof steps)[number], string | Date | null>>;
}) {
  const activeIndex = Math.max(steps.indexOf(status as (typeof steps)[number]), 0);
  return (
    <div className="grid gap-4 md:grid-cols-5">
      {steps.map((step, index) => {
        const completed = index < activeIndex;
        const current = index === activeIndex;

        return (
          <div key={step} className="relative flex flex-col items-center text-center">
            {index < steps.length - 1 ? (
              <div className={`absolute left-1/2 top-4 hidden h-0.5 w-full md:block ${index < activeIndex ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`} />
            ) : null}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-sm ${
                completed
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : current
                    ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)] shadow-[0_0_0_6px_rgba(26,77,46,0.12)]"
                    : "border-[color:var(--border)] bg-[var(--bg-alt)] text-[var(--ink-muted)]"
              }`}
            >
              {completed ? "✓" : "•"}
            </span>
            <p className="mt-3 text-xs font-semibold text-[var(--ink)]">{labels[step]}</p>
            <p className="mt-1 text-[10px] text-[var(--ink-muted)]">{timestamps[step] ? formatDate(timestamps[step] as string) : current ? "In progress" : "Pending"}</p>
          </div>
        );
      })}
    </div>
  );
}
