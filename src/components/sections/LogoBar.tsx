export function LogoBar() {
  return (
    <section className="border-y border-[color:var(--border)] py-10">
      <div className="container-shell">
        <p className="text-center text-xs uppercase tracking-[0.3em] text-[var(--ink-muted)]">Trusted by distributors supplying to</p>
        <div className="mt-6 grid gap-6 text-center font-display text-2xl text-[var(--ink-muted)] md:grid-cols-6">
          {["Agri India Co.", "KisanMart", "GreenFields Pvt.", "BharatSeeds", "NorthStar Agro", "VidarbhaFarm"].map((name) => (
            <p key={name}>{name}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
