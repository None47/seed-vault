"use client";

import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="card max-w-xl p-10 text-center">
        <p className="section-label">Something failed</p>
        <h1 className="text-5xl">The page could not be rendered.</h1>
        <p className="mt-4 text-sm text-[var(--ink-muted)]">{error.message || "An unexpected error occurred while loading SeedVault."}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset} type="button">
            Try again
          </Button>
          <Button onClick={() => (window.location.href = "/")} type="button" variant="ghost">
            Back home
          </Button>
        </div>
      </div>
    </div>
  );
}
