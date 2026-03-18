import Link from "next/link";

export function HeroSection() {
  const batches = [
    ["🌾", "HYV Wheat WH-147", "Lot #WH2024-08 · Punjab", "₹2,840/qt", "✓ Certified"],
    ["🌽", "Hybrid Maize DKC-9144", "Lot #MZ2024-11 · Karnataka", "₹1,620/kg", "Low Stock"],
    ["🫘", "Soybean JS-335", "Lot #SY2024-09 · MP", "₹980/kg", "✓ Certified"],
    ["🌻", "Sunflower KBSH-44", "Lot #SF2024-07 · Rajasthan", "₹3,100/kg", "✓ Certified"]
  ];

  return (
    <section className="relative overflow-hidden pt-36 pb-24">
      <div className="absolute inset-0">
        <div className="absolute right-[12%] top-8 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(26,77,46,0.18),transparent_70%)]" />
        <div className="absolute bottom-0 left-[10%] h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(200,151,58,0.2),transparent_70%)]" />
        <div className="grid-mask absolute inset-0" />
      </div>
      <div className="container-shell relative grid gap-16 lg:grid-cols-2">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-pale)] px-4 py-2 text-sm text-[var(--ink-soft)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Verified B2B Seed Platform — Open for Applications
          </div>
          <h1 className="mt-8 text-5xl leading-none sm:text-6xl lg:text-[64px]">
            India's <span className="italic text-primary">trusted</span> seed
            <br />
            procurement platform
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[var(--ink-muted)]">
            Buy certified seeds in bulk directly from a verified supplier. KYC-verified buyers only. GST invoice on every order. Serving distributors across 14 states.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="rounded-lg bg-primary px-6 py-4 text-white shadow-glow transition hover:translate-y-[-1px]">
              Apply as Buyer →
            </Link>
            <Link href="/products" className="rounded-lg border border-[color:var(--border-strong)] px-6 py-4">
              Browse Catalogue
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3">
              {["AP", "KM", "GF", "BS"].map((item, index) => (
                <span key={item} className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--bg)] text-xs text-white ${index % 2 === 0 ? "bg-primary" : "bg-[var(--accent)]"}`}>
                  {item}
                </span>
              ))}
            </div>
            <p className="text-sm text-[var(--ink-soft)]">200+ verified distributors across 14 states</p>
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl">Live Seed Batches</h2>
            <div className="flex items-center gap-2 text-sm text-success"><span className="h-2 w-2 rounded-full bg-success" />342 in stock</div>
          </div>
          <div className="mt-6 space-y-4">
            {batches.map((batch) => (
              <div key={batch[1]} className="rounded-2xl border border-[color:var(--border)] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{batch[0]} {batch[1]}</p>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">{batch[2]}</p>
                  </div>
                  <div className="text-right">
                    <p className="price text-xl">{batch[3]}</p>
                    <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs ${batch[4] === "Low Stock" ? "bg-[rgba(245,158,11,0.14)] text-warning" : "bg-[rgba(22,163,74,0.12)] text-success"}`}>{batch[4]}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 divide-x divide-[color:var(--border)] rounded-2xl bg-[var(--bg-alt)] p-4 text-center text-sm">
            <div><p className="font-medium">48h</p><p className="text-[var(--ink-muted)]">Avg dispatch</p></div>
            <div><p className="font-medium">99.2%</p><p className="text-[var(--ink-muted)]">Germination</p></div>
            <div><p className="font-medium">ISC</p><p className="text-[var(--ink-muted)]">Certified</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
