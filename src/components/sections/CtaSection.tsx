import Link from "next/link";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-[var(--ink)] py-24 text-white">
      <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(22,163,74,0.22),transparent_70%)]" />
      <div className="container-shell relative text-center">
        <h2 className="font-display text-5xl">Ready to start sourcing seeds?</h2>
        <p className="mx-auto mt-5 max-w-2xl text-white/70">Apply today. KYC approved in 24 hours.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/register" className="rounded-lg bg-white px-6 py-4 text-[var(--ink)]">Apply as Buyer</Link>
          <Link href="/products" className="rounded-lg border border-white/30 px-6 py-4">Browse Catalogue</Link>
        </div>
        <p className="mt-6 text-sm text-white/60">No fees to register · GST invoice on every order</p>
      </div>
    </section>
  );
}
