import Link from "next/link";
import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { CartTable } from "@/components/buyer/CartTable";
import { GSTBreakup } from "@/components/buyer/GSTBreakup";
import { requireBuyer } from "@/lib/server";

export default async function CartPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");

  const items = buyer.cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.pricePerUnit, 0);
  const gst = items.reduce((sum, item) => sum + item.qty * item.pricePerUnit * (item.product.gstRate / 100), 0);
  const total = subtotal + gst;

  return (
    <>
      <AppTopbar title="My Cart" />
      <div className="grid gap-6 p-6 lg:grid-cols-[1fr_360px]">
        {items.length ? <CartTable items={items} /> : <div className="card flex min-h-[320px] flex-col items-center justify-center p-10 text-center"><p className="font-display text-4xl">Your cart is empty</p><Link className="mt-6 rounded-lg bg-primary px-5 py-3 text-white" href="/dashboard/shop">Shop Seeds →</Link></div>}
        <div className="space-y-6">
          <div className="card sticky top-24 p-6 text-sm">
            <h2 className="font-display text-[20px]">Order Summary</h2>
            <div className="space-y-3 border-b border-[color:var(--border)] py-4">
              <div className="flex justify-between"><span>Items subtotal</span><span>{subtotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Total GST</span><span>{gst.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>FREE</span></div>
            </div>
            <div className="border-b border-[color:var(--border)] py-4">
              <div className="flex justify-between text-base font-semibold">
                <span>Grand Total</span>
                <span>{total.toLocaleString("en-IN")}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">(incl. all taxes)</p>
            </div>
            <div className="border-b border-[color:var(--border)] py-4">
              <p>Available Credit: ₹{new Intl.NumberFormat("en-IN").format((buyer.buyerProfile?.creditLimit || 0) - (buyer.buyerProfile?.creditUsed || 0))}</p>
              <label className="mt-3 flex items-center justify-between rounded-xl bg-[var(--bg-alt)] px-3 py-2">
                <span>Use credit for this order</span>
                <input type="checkbox" />
              </label>
            </div>
            <Link className="mt-4 block rounded-lg bg-primary px-5 py-3 text-center text-white" href="/dashboard/checkout">
              Proceed to Checkout →
            </Link>
            <Link className="mt-3 block text-center text-[13px] text-[var(--ink-muted)]" href="/dashboard/shop">
              Continue Shopping
            </Link>
          </div>
          <GSTBreakup buyerState={buyer.buyerProfile?.state} delivery={0} discount={0} gst={gst} items={items.map((item) => ({ gstAmount: item.qty * item.pricePerUnit * (item.product.gstRate / 100), gstRate: item.product.gstRate, hsnCode: item.product.hsnCode, productName: item.product.name, subtotal: item.qty * item.pricePerUnit, total: item.qty * item.pricePerUnit * (1 + item.product.gstRate / 100) }))} sellerState={process.env.SELLER_STATE} subtotal={subtotal} total={total} />
        </div>
      </div>
    </>
  );
}
