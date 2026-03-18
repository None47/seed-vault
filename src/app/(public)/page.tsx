import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

const batches = [
  ["🌾", "bg-green-50", "HYV Wheat WH-147", "Lot #WH2024-08 · Punjab", "₹2,840/qt", "✓ Certified", "badge-active"],
  ["🌽", "bg-yellow-50", "Hybrid Maize DKC-9144", "Lot #MZ2024-11 · Karnataka", "₹1,620/kg", "Low Stock", "badge-pending"],
  ["🫘", "bg-blue-50", "Soybean JS-335", "Lot #SY2024-09 · MP", "₹980/kg", "✓ Certified", "badge-active"],
  ["🌻", "bg-orange-50", "Sunflower KBSH-44", "Lot #SF2024-07 · Rajasthan", "₹3,100/kg", "✓ Certified", "badge-active"]
];

const features = [
  ["🔍", "Certified Catalogue", "ISC-certified batches with full lot traceability and germination data"],
  ["📦", "Bulk Ordering", "MOQ-based tiered pricing. The more you order, the more you save"],
  ["📊", "Inventory Tracking", "Real-time stock visibility. Low-stock alerts before you run out"],
  ["🏦", "Credit Lines", "Net-30 payment terms for approved buyers. Up to ₹5L credit limit"],
  ["🧾", "GST Invoices", "Auto-generated PDF invoice with HSN codes on every single order"],
  ["📍", "Pincode Delivery", "Enter your pincode to check delivery availability and estimated days"]
];

const categories = [
  ["🌾", "Cereals & Millets", "84 active batches"],
  ["🫘", "Pulses & Legumes", "62 active batches"],
  ["🌻", "Oilseeds", "49 active batches"],
  ["🥬", "Vegetables", "107 active batches"],
  ["🌿", "Cash Crops", "33 active batches"],
  ["🌺", "Floriculture", "28 active batches"],
  ["🎋", "Fodder Crops", "21 active batches"]
];

const complianceItems = [
  ["Seeds Act 1966", "All varieties notified and compliant with Indian seed law"],
  ["ISC Batch Certification", "Every batch certified for germination, purity, and moisture content"],
  ["GSTIN Verified Buyers", "All buyers KYC verified against GSTIN and PAN databases"],
  ["Full Lot Traceability", "QR code on every batch traces origin farm to your warehouse"]
];

const testimonials = [
  [
    "SeedVault has transformed how we source seeds. The KYC process gave us confidence in the quality.",
    "Rajesh Kumar",
    "KisanMart",
    "Punjab"
  ],
  [
    "GST invoices are automatic. Saved us 2 hours every order on paperwork.",
    "Meena Agarwal",
    "GreenFields Pvt.",
    "MP"
  ],
  [
    "Credit line feature is excellent. Net-30 terms helped our cash flow immensely.",
    "Suresh Patel",
    "BharatSeeds",
    "Gujarat"
  ]
];

export default function LandingPage() {
  return (
    <main>
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-[color:var(--border)] bg-[rgba(248,246,241,0.88)] backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link className="flex items-center gap-3" href="/">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white">SV</span>
            <span className="font-display text-[20px] text-[var(--ink)]">SeedVault</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-[var(--ink-muted)] md:flex">
            <a href="#workflow">How it Works</a>
            <a href="#catalogue">Products</a>
            <a href="#compliance">Compliance</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/login"><Button size="sm" type="button" variant="ghost">Sign In</Button></Link>
            <Link href="/register"><Button size="sm" type="button">Apply as Buyer →</Button></Link>
          </div>
          <button className="md:hidden">☰</button>
        </div>
      </header>

      <section className="relative overflow-hidden pb-20 pt-[140px]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_20%,rgba(26,77,46,0.12),transparent_32%),radial-gradient(circle_at_15%_85%,rgba(200,151,58,0.12),transparent_24%)]" />
        <div className="absolute inset-0 grid-mask opacity-50" />
        <div className="grain-overlay absolute inset-0 opacity-[0.03]" />
        <div className="container relative grid items-center gap-16 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(200,151,58,0.3)] bg-[var(--accent-pale)] px-4 py-1.5 text-[13px] text-[#8A6520]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--success)]" />
              Now Accepting Applications — B2B Only
            </div>
            <h1 className="mt-8 text-[clamp(52px,7vw,68px)] leading-none tracking-[-2.5px] text-[var(--ink)]">
              India's trusted
              <br />
              <em className="text-[var(--primary)]">seed</em> procurement
              <br />
              platform
            </h1>
            <p className="mt-6 max-w-[460px] text-[17px] font-light leading-[1.7] text-[var(--ink-muted)]">
              Buy ISC-certified seeds in bulk directly from a verified supplier. KYC-verified buyers only. Auto GST invoices. Serving distributors across 14 states.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register"><Button className="shadow-[0_6px_24px_rgba(26,77,46,0.2)] hover:shadow-[0_6px_24px_rgba(26,77,46,0.3)]" size="lg" type="button">Apply as Buyer →</Button></Link>
              <Link href="/products"><Button size="lg" type="button" variant="ghost">Browse Catalogue</Button></Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-[13px] text-[var(--ink-muted)]">
              <div className="flex">
                {["KR", "MA", "SB", "TP"].map((initial, index) => (
                  <span key={initial} className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--bg)] text-[11px] font-semibold text-white" style={{ backgroundColor: ["#1A4D2E", "#C8973A", "#3B6B8A", "#8B4513"][index], marginLeft: index === 0 ? 0 : -8 }}>
                    {initial}
                  </span>
                ))}
              </div>
              <span>Trusted by 200+ distributors across 14 states</span>
            </div>
          </div>

          <div className="card overflow-hidden rounded-[20px] shadow-[var(--shadow-lg)]">
            <div className="flex items-center justify-between border-b border-[color:var(--border)] bg-[var(--bg-alt)] px-5 py-4">
              <p className="text-sm font-semibold">Live Seed Batches</p>
              <p className="text-xs text-[var(--success)]">● 342 in stock</p>
            </div>
            <div className="space-y-1 p-3">
              {batches.map(([emoji, bg, name, lot, price, badge, badgeClass]) => (
                <div key={name} className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-[var(--bg-alt)]">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg}`}>{emoji}</div>
                  <div className="flex-1">
                    <p className="text-[13.5px] font-semibold">{name}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{lot}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--primary)]">{price}</p>
                    <span className={badgeClass}>{badge}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 divide-x divide-[color:var(--border)] border-t border-[color:var(--border)] px-5 py-3 text-center text-xs text-[var(--ink-muted)]">
              <p><span className="block font-semibold text-[var(--ink)]">48h</span>Avg. dispatch</p>
              <p><span className="block font-semibold text-[var(--ink)]">99.2%</span>Germination</p>
              <p><span className="block font-semibold text-[var(--ink)]">ISC</span>Certified</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[color:var(--border)] py-10">
        <div className="container text-center">
          <p className="text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Trusted by distributors supplying to</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-12 font-display text-[16px] text-[var(--ink-muted)] opacity-50">
            <span>Agri India Co.</span><span>KisanMart</span><span>GreenFields Pvt.</span><span>BharatSeeds</span><span>NorthStar Agro</span><span>VidarbhaFarm</span>
          </div>
        </div>
      </section>

      <section className="section-alt" id="workflow">
        <div className="container">
          <div className="mx-auto max-w-[520px] text-center">
            <p className="section-label">How it works</p>
            <h2 className="text-5xl">From registration to first order in 48 hours</h2>
            <p className="mt-4 text-base text-[var(--ink-muted)]">KYC-led onboarding built for regulated seed distribution across India.</p>
          </div>
          <div className="relative mt-16 grid gap-8 md:grid-cols-4">
            <div className="absolute left-[15%] right-[15%] top-7 hidden h-px bg-gradient-to-r from-[var(--primary-light)] to-[var(--primary-light)] opacity-40 md:block" />
            {[
              { icon: "📋", title: "Register", desc: "Submit your details and business docs", time: "~10 mins", active: false },
              { icon: "🪪", title: "KYC Verification", desc: "Upload GST cert, PAN, trade license", time: "24hr review", active: true },
              { icon: "✅", title: "Admin Approval", desc: "We verify and approve your account", time: "Same day", active: false },
              { icon: "🌱", title: "Start Ordering", desc: "Browse, order, pay, track", time: "Instant access", active: false }
            ].map((step) => (
              <div key={step.title} className="px-6 py-8 text-center">
                <div className={`relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full border text-xl ${step.active ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-[0_0_0_6px_rgba(26,77,46,0.12)]" : "border-[color:var(--border-strong)] bg-white"}`}>{step.icon}</div>
                <h3 className="mt-5 text-[15px] font-semibold">{step.title}</h3>
                <p className="mt-2 text-[13.5px] leading-6 text-[var(--ink-muted)]">{step.desc}</p>
                <span className="mt-3 inline-block rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">{step.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="max-w-[560px]">
            <p className="section-label">Platform features</p>
            <h2 className="text-5xl">Everything built for Indian B2B procurement</h2>
            <p className="mt-4 text-base text-[var(--ink-muted)]">A modern operator stack for compliant seed sales, invoicing, stock visibility, and buyer finance.</p>
          </div>
          <div className="mt-12 overflow-hidden rounded-2xl bg-[var(--border)]">
            <div className="grid gap-px md:grid-cols-2 xl:grid-cols-3">
              {features.map(([icon, title, desc]) => (
                <div key={title} className="bg-[var(--bg)] p-8 transition-colors hover:bg-white">
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary-light)] text-xl">{icon}</div>
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink-muted)]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--primary)] py-20 text-white">
        <div className="container grid overflow-hidden rounded-2xl border border-white/10 md:grid-cols-4">
          {[
            ["₹48Cr", "GMV processed to date"],
            ["200+", "Verified distributors"],
            ["14", "States covered"],
            ["99.2%", "Avg. germination rate"]
          ].map(([value, label]) => (
            <div key={label} className="border-white/10 px-6 py-10 text-center md:border-r last:md:border-r-0">
              <p className="font-display text-[52px] tracking-[-2px]">{value}</p>
              <p className="mt-2 text-sm text-white/65">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="text-center">
            <p className="section-label">Testimonials</p>
            <h2 className="text-5xl">What our buyers say</h2>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {testimonials.map(([quote, author, business, state]) => (
              <div key={author} className="card p-6">
                <p className="text-[15px] italic leading-7 text-[var(--ink-soft)]">“{quote}”</p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary-light)] text-sm font-semibold text-[var(--primary)]">
                    {author.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{author}</p>
                    <p className="text-sm text-[var(--ink-muted)]">{business}, {state}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="catalogue">
        <div className="container">
          <div className="text-center">
            <p className="section-label">Seed catalogue</p>
            <h2 className="text-5xl">Explore by crop category</h2>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {categories.map(([emoji, name, count]) => (
              <div key={name} className="card cursor-pointer p-6 transition-all hover:-translate-y-1 hover:border-[var(--primary-mid)] hover:shadow-[var(--shadow-md)]">
                <div className="text-3xl">{emoji}</div>
                <h3 className="mt-4 text-[15px] font-semibold">{name}</h3>
                <p className="mt-1 text-[12.5px] text-[var(--ink-muted)]">{count}</p>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[var(--primary)]">
                  <span>Browse</span><span>→</span>
                </div>
              </div>
            ))}
            <div className="rounded-xl bg-[var(--primary)] p-6 text-white transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-md)]">
              <div className="text-3xl">🔎</div>
              <h3 className="mt-4 text-[15px] font-semibold">View all categories</h3>
              <p className="mt-1 text-[12.5px] text-white/60">342 total batches</p>
              <div className="mt-4 text-xs font-semibold text-white/80">See full catalogue →</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-alt" id="compliance">
        <div className="container grid items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="section-label">Trust & compliance</p>
            <h2 className="text-5xl">Built for India's regulated seed market</h2>
            <p className="mt-4 text-base text-[var(--ink-muted)]">Compliance-first workflows across buyer onboarding, batch documentation, and tax invoicing.</p>
            <div className="mt-8 border-t border-[color:var(--border)]">
              {complianceItems.map(([title, desc]) => (
                <div key={title} className="flex gap-4 border-b border-[color:var(--border)] py-5">
                  <span className="mt-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[var(--primary-light)] text-xs text-[var(--primary)]">✓</span>
                  <div>
                    <p className="text-[14.5px] font-semibold">{title}</p>
                    <p className="mt-1 text-[13px] leading-6 text-[var(--ink-muted)]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["🏛️", "Seeds Act 1966", "Compliant"],
              ["🔖", "ISC Certification", "Certified"],
              ["📋", "GST Compliance", "Automated"],
              ["🔍", "Lot Traceability", "End-to-end"]
            ].map(([emoji, title, status]) => (
              <div key={title} className="card p-6">
                <div className="text-3xl">{emoji}</div>
                <h3 className="mt-3 text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-[12.5px] leading-6 text-[var(--ink-muted)]">SeedVault keeps this compliance layer active on every transaction.</p>
                <span className="mt-3 inline-flex rounded-full bg-[var(--primary-light)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">✓ {status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="container">
          <div className="text-center">
            <p className="section-label">Pricing</p>
            <h2 className="text-5xl">Simple, transparent pricing</h2>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              { name: "STARTER", price: "₹0", desc: "Up to 10 orders/month, basic tracking, no credit line", cta: "Get started free", featured: false },
              { name: "GROWTH", price: "₹4,999/mo", desc: "Unlimited orders, ₹5L credit line, net-30 terms, priority KYC 12hr, account manager", cta: "Apply for Growth", featured: true },
              { name: "ENTERPRISE", price: "Custom", desc: "API integration, ERP sync, white-label, SLA support", cta: "Contact sales", featured: false }
            ].map((plan) => (
              <div key={plan.name} className={`card p-8 ${plan.featured ? "border-[var(--primary)]" : ""}`}>
                {plan.featured ? <span className="inline-flex rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">Most popular</span> : null}
                <p className="mt-4 text-xs uppercase tracking-[0.3em] text-[var(--ink-muted)]">{plan.name}</p>
                <h3 className="price mt-4 text-5xl">{plan.price}</h3>
                <p className="mt-4 min-h-[72px] text-sm leading-7 text-[var(--ink-muted)]">{plan.desc}</p>
                <Button className="mt-8 w-full justify-center" type="button" variant={plan.featured ? "primary" : "ghost"}>{plan.cta}</Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container text-center">
          <p className="section-label">FAQ</p>
          <h2 className="text-5xl">Frequently asked questions</h2>
          <FaqAccordion />
        </div>
      </section>

      <section className="relative overflow-hidden bg-[var(--ink)] py-28 text-white">
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(26,77,46,0.45),transparent_70%)]" />
        <div className="container text-center">
          <div className="mx-auto max-w-[600px]">
            <h2 className="text-[52px] tracking-[-2px]">
              Ready to transform your
              <br />
              <em className="text-[var(--accent-pale)]">seed procurement?</em>
            </h2>
            <p className="mt-4 text-base leading-7 text-white/60">Join 200+ verified distributors. KYC approved in 24 hours. GST invoice on every order.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Button className="bg-white text-[var(--ink)] hover:bg-[var(--bg)]" size="lg" type="button">Apply as Buyer</Button>
              <Button className="border-white/20 text-white/70 hover:border-white/30 hover:bg-white/5" size="lg" type="button" variant="ghost">Schedule a Demo</Button>
            </div>
            <p className="mt-6 text-[12.5px] text-white/35">No fees to register · Cancel anytime · 24hr KYC approval</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[color:var(--border)] py-16">
        <div className="container">
          <div className="mb-16 grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white">SV</span>
                <span className="font-display text-[20px]">SeedVault</span>
              </div>
              <p className="mt-3 max-w-[260px] text-[13.5px] leading-6 text-[var(--ink-muted)]">A verified B2B procurement platform for certified seed sourcing, GST invoicing, inventory visibility, and buyer credit control.</p>
              <p className="mt-3 text-[13.5px] text-[var(--ink-muted)]">Regulated under Seeds Act 1966</p>
              <span className="mt-3 inline-flex rounded-full bg-[var(--primary-light)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">ISC Certified Platform</span>
            </div>
            {[
              { title: "Platform", links: ["Marketplace", "Orders", "Invoices", "Credit Account"] },
              { title: "Company", links: ["About Us", "Contact", "Blog", "Careers"] },
              { title: "Legal", links: ["Privacy Policy", "Terms", "Compliance", "Refund Policy"] }
            ].map((column) => (
              <div key={column.title}>
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.06em] text-[var(--ink-soft)]">{column.title}</p>
                <div className="space-y-3">
                  {column.links.map((link) => (
                    <p key={link} className="text-[13.5px] text-[var(--ink-muted)]">{link}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col justify-between gap-3 border-t border-[color:var(--border)] pt-6 text-[12.5px] text-[var(--ink-muted)] md:flex-row">
            <p>© 2024 SeedVault Technologies Pvt. Ltd.</p>
            <p>Regulated under Seeds Act 1966 · ISC Certified</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
