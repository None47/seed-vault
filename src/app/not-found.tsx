import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="card max-w-xl p-10 text-center">
        <p className="section-label">404</p>
        <h1 className="text-5xl">This page does not exist.</h1>
        <p className="mt-4 text-sm text-[var(--ink-muted)]">The SeedVault page you requested could not be found or may have been moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/">
            <Button type="button">Go to homepage</Button>
          </Link>
          <Link href="/login">
            <Button type="button" variant="ghost">
              Sign in
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
