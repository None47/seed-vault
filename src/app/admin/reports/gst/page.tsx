import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { generateCSV } from "@/lib/csv";

export default async function GstReportsPage() {
  const orders = await prisma.order.findMany({
    where: { paymentStatus: "PAID" },
    include: {
      items: true,
      buyer: { include: { buyerProfile: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const monthly = new Map<string, { taxable: number; cgst: number; sgst: number; igst: number; totalTax: number; invoiceCount: number }>();
  const hsnRows = new Map<string, { description: string; uom: string; qty: number; taxable: number; gstRate: number; taxAmount: number }>();
  const buyerRows = new Map<string, { name: string; gstin: string; invoiceCount: number; taxable: number; tax: number; total: number }>();

  for (const order of orders) {
    const month = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(order.createdAt);
    const sameState = order.deliveryState === process.env.SELLER_STATE;
    const monthEntry = monthly.get(month) || { taxable: 0, cgst: 0, sgst: 0, igst: 0, totalTax: 0, invoiceCount: 0 };
    monthEntry.taxable += order.subtotal;
    monthEntry.totalTax += order.gstAmount;
    monthEntry.invoiceCount += 1;
    if (sameState) {
      monthEntry.cgst += order.gstAmount / 2;
      monthEntry.sgst += order.gstAmount / 2;
    } else {
      monthEntry.igst += order.gstAmount;
    }
    monthly.set(month, monthEntry);

    const buyerKey = order.buyer.buyerProfile?.gstin || order.buyer.email;
    const buyerEntry = buyerRows.get(buyerKey) || {
      name: order.buyer.buyerProfile?.businessName || order.buyer.name,
      gstin: order.buyer.buyerProfile?.gstin || "-",
      invoiceCount: 0,
      taxable: 0,
      tax: 0,
      total: 0
    };
    buyerEntry.invoiceCount += 1;
    buyerEntry.taxable += order.subtotal;
    buyerEntry.tax += order.gstAmount;
    buyerEntry.total += order.total;
    buyerRows.set(buyerKey, buyerEntry);

    for (const item of order.items) {
      const hsnEntry = hsnRows.get(item.hsnCode) || {
        description: item.productName,
        uom: item.unit,
        qty: 0,
        taxable: 0,
        gstRate: item.gstRate,
        taxAmount: 0
      };
      hsnEntry.qty += item.qty;
      hsnEntry.taxable += item.subtotal;
      hsnEntry.taxAmount += item.gstAmount;
      hsnRows.set(item.hsnCode, hsnEntry);
    }
  }

  const summaryRows = Array.from(monthly.entries()).map(([month, row]) => ({ month, ...row }));
  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(
    generateCSV(summaryRows, [
      { key: "month", label: "Month" },
      { key: "taxable", label: "Taxable Value" },
      { key: "cgst", label: "CGST" },
      { key: "sgst", label: "SGST" },
      { key: "igst", label: "IGST" },
      { key: "totalTax", label: "Total Tax" },
      { key: "invoiceCount", label: "Invoice Count" }
    ])
  )}`;

  return (
    <>
      <AppTopbar title="GST Reports" />
      <div className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-label">GSTR-1 Summary</p>
            <h2 className="text-4xl">Monthly, HSN and buyer-wise GST reporting</h2>
          </div>
          <div className="flex gap-3">
            <a className="rounded-lg border border-[color:var(--border-strong)] px-4 py-2 text-sm font-medium" download="seedvault-gstr1.csv" href={csvHref}>
              Download GSTR-1 CSV
            </a>
            <Link className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white" href="/admin/reports">
              Back to Reports
            </Link>
          </div>
        </div>

        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)] text-left">
              <tr>
                {["Month", "Taxable", "CGST", "SGST", "IGST", "Total Tax", "Invoices"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summaryRows.map((row) => (
                <tr key={row.month} className="border-t border-[color:var(--border)]">
                  <td className="px-4 py-3">{row.month}</td>
                  <td className="px-4 py-3">{formatCurrency(row.taxable)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.cgst)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.sgst)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.igst)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.totalTax)}</td>
                  <td className="px-4 py-3">{row.invoiceCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="card overflow-x-auto p-5">
            <h3 className="text-2xl">HSN Summary</h3>
            <table className="mt-4 min-w-full text-sm">
              <thead className="text-left text-[var(--ink-muted)]">
                <tr>
                  <th className="pb-2">HSN</th>
                  <th className="pb-2">Description</th>
                  <th className="pb-2">Qty</th>
                  <th className="pb-2">Taxable</th>
                  <th className="pb-2">Tax</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(hsnRows.entries()).map(([hsn, row]) => (
                  <tr key={hsn} className="border-t border-[color:var(--border)]">
                    <td className="py-3">{hsn}</td>
                    <td className="py-3">{row.description}</td>
                    <td className="py-3">{row.qty} {row.uom}</td>
                    <td className="py-3">{formatCurrency(row.taxable)}</td>
                    <td className="py-3">{formatCurrency(row.taxAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card overflow-x-auto p-5">
            <h3 className="text-2xl">Buyer-wise Sales</h3>
            <table className="mt-4 min-w-full text-sm">
              <thead className="text-left text-[var(--ink-muted)]">
                <tr>
                  <th className="pb-2">Buyer</th>
                  <th className="pb-2">GSTIN</th>
                  <th className="pb-2">Invoices</th>
                  <th className="pb-2">Taxable</th>
                  <th className="pb-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(buyerRows.values()).map((row) => (
                  <tr key={`${row.gstin}-${row.name}`} className="border-t border-[color:var(--border)]">
                    <td className="py-3">{row.name}</td>
                    <td className="py-3">{row.gstin}</td>
                    <td className="py-3">{row.invoiceCount}</td>
                    <td className="py-3">{formatCurrency(row.taxable)}</td>
                    <td className="py-3">{formatCurrency(row.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
