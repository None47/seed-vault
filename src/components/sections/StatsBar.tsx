export function StatsBar() {
  return (
    <section className="bg-primary py-12 text-white">
      <div className="container-shell grid gap-8 text-center md:grid-cols-4">
        {["₹48Cr GMV", "200+ Buyers", "14 States", "99.2% Germination"].map((item) => (
          <div key={item}>
            <p className="font-display text-5xl">{item.split(" ")[0]}</p>
            <p className="mt-2 text-sm text-white/80">{item.replace(item.split(" ")[0], "").trim()}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
