export function CategoriesSection() {
  const items = [
    ["🌾", "Cereals & Millets", "84 active batches"],
    ["🫘", "Pulses & Legumes", "62 active batches"],
    ["🌻", "Oilseeds", "49 active batches"],
    ["🥬", "Vegetables", "107 active batches"],
    ["🌿", "Cash Crops", "33 active batches"],
    ["🌺", "Floriculture", "28 active batches"],
    ["🎋", "Fodder Crops", "21 active batches"],
    ["🔎", "View All", "342 total batches available"]
  ];
  return (
    <section className="section-shell" id="catalogue">
      <div className="container-shell">
        <h2 className="text-center font-display text-5xl">Explore our seed catalogue</h2>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item, index) => (
            <div key={item[1]} className={`rounded-2xl border p-6 transition hover:-translate-y-2 ${index === items.length - 1 ? "border-primary bg-primary text-white" : "border-[color:var(--border)] bg-white hover:border-primary"}`}>
              <div className="text-3xl">{item[0]}</div>
              <h3 className="mt-5 font-display text-3xl">{item[1]}</h3>
              <p className="mt-3 text-sm opacity-75">{item[2]}</p>
              <p className="mt-6 text-sm">Browse →</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
