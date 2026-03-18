export function Footer() {
  return (
    <footer className="border-t border-[color:var(--border)] bg-white">
      <div className="container-shell grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">SV</span>
            <span className="font-display text-2xl">SeedVault</span>
          </div>
          <p className="mt-4 text-sm text-[var(--ink-muted)]">Verified B2B seed procurement for distributors, agri retailers, and trade buyers across India.</p>
        </div>
        <div>
          <h4 className="font-medium">Product</h4>
          <div className="mt-4 space-y-2 text-sm text-[var(--ink-muted)]">
            <p>Marketplace</p>
            <p>Seed Catalogue</p>
            <p>Orders</p>
            <p>Invoices</p>
          </div>
        </div>
        <div>
          <h4 className="font-medium">Company</h4>
          <div className="mt-4 space-y-2 text-sm text-[var(--ink-muted)]">
            <p>About</p>
            <p>Contact</p>
            <p>Blog</p>
            <p>Careers</p>
          </div>
        </div>
        <div>
          <h4 className="font-medium">Legal</h4>
          <div className="mt-4 space-y-2 text-sm text-[var(--ink-muted)]">
            <p>Privacy Policy</p>
            <p>Terms</p>
            <p>Compliance</p>
            <p>Refund Policy</p>
          </div>
        </div>
      </div>
      <div className="container-shell flex flex-col justify-between gap-4 border-t border-[color:var(--border)] py-6 text-sm text-[var(--ink-muted)] md:flex-row">
        <p>© {new Date().getFullYear()} SeedVault. All rights reserved.</p>
        <p>ISC Certified Platform</p>
      </div>
    </footer>
  );
}
