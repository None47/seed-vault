export function HowItWorks() {
  const steps = [
    ["📋", "Register", "Submit your details and business docs", "~10 mins"],
    ["🪪", "KYC Verification", "Upload GST cert, PAN, trade license", "24hr review"],
    ["✅", "Admin Approval", "We verify and approve your account", "Same day"],
    ["🌱", "Start Ordering", "Browse, order, pay, track", "Instant access"]
  ];
  return (
    <section className="section-shell bg-[var(--bg-alt)]" id="workflow">
      <div className="container-shell">
        <h2 className="text-center font-display text-5xl">From registration to first order in 48 hours</h2>
        <div className="relative mt-16 grid gap-8 lg:grid-cols-4">
          <div className="absolute left-0 right-0 top-12 hidden h-px bg-[color:var(--border-strong)] lg:block" />
          {steps.map((step, index) => (
            <div key={step[1]} className="relative rounded-2xl border border-[color:var(--border)] bg-white p-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ${index === 1 ? "bg-[rgba(22,163,74,0.15)] ring-8 ring-[rgba(22,163,74,0.08)]" : "bg-[var(--bg-alt)]"}`}>{step[0]}</div>
              <h3 className="mt-5 font-display text-3xl">{step[1]}</h3>
              <p className="mt-3 text-sm text-[var(--ink-muted)]">{step[2]}</p>
              <p className="mt-5 text-xs uppercase tracking-[0.2em] text-primary">{step[3]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
