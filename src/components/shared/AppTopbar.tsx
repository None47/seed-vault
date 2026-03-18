import { NotificationBell } from "@/components/shared/NotificationBell";
import Link from "next/link";

export function AppTopbar({ title, actionHref, actionLabel }: { title: string; actionHref?: string; actionLabel?: string }) {
  return (
    <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[color:var(--border)] bg-[rgba(248,246,241,0.9)] px-6 backdrop-blur">
      <h1 className="font-display text-[20px] text-[var(--ink)]">{title}</h1>
      <div className="flex items-center gap-3">
        <NotificationBell />
        {actionHref && actionLabel && (
          <Link href={actionHref} className="inline-flex rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:-translate-y-px hover:bg-[var(--primary-mid)]">
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
