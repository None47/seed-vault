import { cn } from "@/lib/utils";

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "success" | "warning" | "danger" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone === "default" && "bg-[var(--accent-pale)] text-[var(--ink-soft)]",
        tone === "success" && "bg-[rgba(22,163,74,0.12)] text-[var(--success)]",
        tone === "warning" && "bg-[rgba(245,158,11,0.14)] text-[var(--warning)]",
        tone === "danger" && "bg-[rgba(220,38,38,0.12)] text-[var(--danger)]"
      )}
    >
      {children}
    </span>
  );
}
