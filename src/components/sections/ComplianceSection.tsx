export function ComplianceSection() {
  const list = [
    "Seeds Act 1966 — all varieties notified and compliant",
    "ISC Batch Certification — germination, purity, moisture certified",
    "GSTIN Verified Buyers — all buyers KYC verified before access",
    "Full Lot Traceability — QR code on every batch"
  ];
  const cards = [
    ["🏛️", "Seeds Act 1966", "✓ Compliant"],
    ["🔖", "ISC Certification", "✓ Certified"],
    ["📋", "GST Compliance", "✓ Automated"],
    ["🔍", "Lot Traceability", "✓ End-to-end"]
  ];
  return (
    <section className="section-shell bg-[var(--bg-alt)]" id="compliance">
      <div className="container-shell grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-5xl">Built for India's regulated seed market</h2>
          <div className="mt-8 space-y-5">
            {list.map((item) => (
              <div key={item} className="flex items-start gap-3 text-[var(--ink-soft)]">
                <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(22,163,74,0.12)] text-success">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {cards.map((card) => (
            <div key={card[1]} className="rounded-2xl bg-white p-6">
              <p className="text-3xl">{card[0]}</p>
              <h3 className="mt-4 font-display text-3xl">{card[1]}</h3>
              <p className="mt-4 inline-flex rounded-full bg-[rgba(22,163,74,0.12)] px-3 py-1 text-xs text-success">{card[2]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
