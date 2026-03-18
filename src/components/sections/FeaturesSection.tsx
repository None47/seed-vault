export function FeaturesSection() {
  const items = [
    ["🔍", "Certified Catalogue", "ISC verified batches, full traceability"],
    ["📦", "Bulk Ordering", "MOQ-based tiered pricing per order"],
    ["📊", "Inventory Tracking", "Real-time stock, low stock alerts"],
    ["🏦", "Credit Lines", "Net-30 terms for approved buyers"],
    ["🧾", "GST Invoices", "Auto-generated PDF on every order"],
    ["📍", "Pincode Delivery", "Check delivery availability instantly"]
  ];
  return (
    <section className="section-shell">
      <div className="container-shell">
        <h2 className="font-display text-5xl">Everything built for Indian B2B procurement</h2>
        <div className="mt-12 grid border border-[color:var(--border)] bg-white md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item[1]} className="border border-[color:var(--border)] p-8">
              <p className="text-3xl">{item[0]}</p>
              <h3 className="mt-4 font-display text-3xl">{item[1]}</h3>
              <p className="mt-3 text-sm text-[var(--ink-muted)]">{item[2]}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
