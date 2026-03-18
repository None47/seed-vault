export default function PrivacyPolicyPage() {
  return (
    <main className="container section">
      <p className="section-label">Legal</p>
      <h1 className="text-5xl">Privacy Policy</h1>
      <div className="mt-8 max-w-4xl space-y-6 text-sm leading-7 text-[var(--ink-muted)]">
        <p>SeedVault collects business identity data, GSTIN, PAN, contact details, addresses, and KYC documents to verify buyer eligibility and process B2B orders in accordance with Indian law.</p>
        <p>KYC documents are stored securely with restricted operational access and are used only for compliance, risk review, invoicing, and account verification. We do not sell KYC data.</p>
        <p>We may process cookies, analytics, and product interaction data to improve performance and user experience. Buyers may request correction or deletion of data subject to legal retention requirements under the IT Act 2000 and tax rules.</p>
        <p>For privacy or deletion requests, contact {process.env.SELLER_EMAIL || "support@yourdomain.com"}.</p>
      </div>
    </main>
  );
}
