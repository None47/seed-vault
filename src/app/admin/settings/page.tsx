import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";

export default async function AdminSettingsPage() {
  const [platform, invoice] = await Promise.all([
    prisma.platformSettings.findFirst(),
    prisma.invoiceSettings.findFirst()
  ]);

  return (
    <>
      <AppTopbar title="Settings" />
      <div className="grid gap-6 p-6 xl:grid-cols-2">
        <div className="card p-6">
          <p className="section-label">Business Profile</p>
          <h2 className="text-3xl">Operational Settings</h2>
          <div className="mt-6 space-y-4 text-sm">
            <p><strong>Business Name:</strong> {platform?.businessName || process.env.SELLER_NAME}</p>
            <p><strong>GSTIN:</strong> {platform?.gstin || process.env.SELLER_GSTIN}</p>
            <p><strong>Phone:</strong> {platform?.phone || process.env.SELLER_PHONE}</p>
            <p><strong>Default Net Days:</strong> {platform?.defaultNetDays || 30}</p>
            <p><strong>Grace Period:</strong> {platform?.gracePeriodDays || 7} days</p>
            <p><strong>Free Delivery Above:</strong> ₹{platform?.freeDeliveryAbove?.toLocaleString("en-IN") || "50,000"}</p>
          </div>
        </div>
        <div className="card p-6">
          <p className="section-label">Invoice Settings</p>
          <h2 className="text-3xl">Invoice Branding</h2>
          <div className="mt-6 space-y-4 text-sm">
            <p><strong>Header Color:</strong> {invoice?.headerColor || "#1A4D2E"}</p>
            <p><strong>Footer Text:</strong> {invoice?.footerText || "Computer generated invoice — no signature required"}</p>
            <p><strong>Terms:</strong> {invoice?.termsText || "Payment due within 30 days of invoice date"}</p>
            <p><strong>Next Order Sequence:</strong> {invoice?.nextOrderSeq || 1}</p>
            <p><strong>Next Invoice Sequence:</strong> {invoice?.nextInvoiceSeq || 1}</p>
          </div>
        </div>
      </div>
    </>
  );
}
