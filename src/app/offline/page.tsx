"use client";

import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6">
      <div className="card max-w-lg p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-2xl">
          📶
        </div>
        <h1 className="mt-6 text-5xl">No internet connection</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--ink-muted)]">
          You can still view previously loaded orders and catalogue pages. Reconnect and try again to
          fetch live inventory, prices, and order updates.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            className="rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-medium text-white"
            onClick={() => window.location.reload()}
            type="button"
          >
            Retry
          </button>
          <Link className="rounded-lg border border-[color:var(--border-strong)] px-5 py-3 text-sm font-medium" href="/">
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
