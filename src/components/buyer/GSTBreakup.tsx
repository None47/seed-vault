import { formatCurrency } from "@/lib/utils";

export function GSTBreakup({
  items,
  buyerState,
  sellerState,
  subtotal,
  gst,
  delivery,
  discount,
  total
}: {
  items?: Array<{ productName?: string; hsnCode?: string; gstRate?: number; subtotal?: number; gstAmount?: number; total?: number }>;
  buyerState?: string;
  sellerState?: string;
  subtotal: number;
  gst: number;
  delivery: number;
  discount: number;
  total: number;
}) {
  const sameState = buyerState && sellerState ? buyerState.toLowerCase() === sellerState.toLowerCase() : false;
  const cgst = sameState ? gst / 2 : 0;
  const sgst = sameState ? gst / 2 : 0;
  const igst = sameState ? 0 : gst;

  return (
    <div className="card p-6">
      <h3 className="font-display text-3xl">GST Breakup</h3>
      {items?.length ? (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-[var(--ink-muted)]">
              <tr>
                <th className="pb-3">Product</th>
                <th className="pb-3">HSN</th>
                <th className="pb-3">Rate</th>
                <th className="pb-3">Taxable</th>
                <th className="pb-3">CGST</th>
                <th className="pb-3">SGST</th>
                <th className="pb-3">IGST</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={`${item.productName}-${index}`} className="border-t border-[color:var(--border)]">
                  <td className="py-3">{item.productName}</td>
                  <td className="py-3">{item.hsnCode}</td>
                  <td className="py-3">{item.gstRate}%</td>
                  <td className="py-3">{formatCurrency(item.subtotal || 0)}</td>
                  <td className="py-3">{formatCurrency(sameState ? (item.gstAmount || 0) / 2 : 0)}</td>
                  <td className="py-3">{formatCurrency(sameState ? (item.gstAmount || 0) / 2 : 0)}</td>
                  <td className="py-3">{formatCurrency(sameState ? 0 : item.gstAmount || 0)}</td>
                  <td className="py-3 text-right">{formatCurrency(item.total || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between"><span>Total Taxable</span><span>{formatCurrency(subtotal)}</span></div>
        <div className="flex justify-between"><span>CGST</span><span>{formatCurrency(cgst)}</span></div>
        <div className="flex justify-between"><span>SGST</span><span>{formatCurrency(sgst)}</span></div>
        <div className="flex justify-between"><span>IGST</span><span>{formatCurrency(igst)}</span></div>
        <div className="flex justify-between"><span>Delivery</span><span>{formatCurrency(delivery)}</span></div>
        <div className="flex justify-between"><span>Discount</span><span>-{formatCurrency(discount)}</span></div>
        <div className="flex justify-between border-t border-[color:var(--border)] pt-3 font-medium"><span>Grand Total</span><span>{formatCurrency(total)}</span></div>
      </div>
      {buyerState && sellerState ? (
        <p className="mt-4 text-xs text-[var(--ink-muted)]">GST calculated based on {buyerState} (buyer) vs {sellerState} (seller).</p>
      ) : null}
    </div>
  );
}
