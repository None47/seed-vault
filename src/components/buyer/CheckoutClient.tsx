"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RazorpayButton } from "@/components/RazorpayButton";

type Address = {
  id: string;
  label: string;
  fullAddress: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

type CartItem = {
  id: string;
  qty: number;
  pricePerUnit: number;
  product: {
    id: string;
    name: string;
    variety: string;
    hsnCode: string;
    unit: string;
    gstRate: number;
  };
};

type Buyer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  buyerProfile: {
    creditLimit: number;
    creditUsed: number;
    state: string;
  } | null;
};

type CheckoutClientProps = {
  addresses: Address[];
  cartItems: CartItem[];
  buyer: Buyer;
  subtotal: number;
  gst: number;
  deliveryCharge: number;
  total: number;
  sellerState: string;
};

export function CheckoutClient({
  addresses,
  cartItems,
  buyer,
  subtotal,
  gst,
  deliveryCharge,
  total,
  sellerState,
}: CheckoutClientProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || ""
  );
  const [paymentMethod, setPaymentMethod] = useState<"ONLINE" | "CREDIT" | "NEFT">("ONLINE");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState("");

  // New address form
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "Main Office", fullAddress: "", city: "", state: "", pincode: "" });
  const [pincodeLoading, setPincodeLoading] = useState(false);

  const creditAvailable = (buyer.buyerProfile?.creditLimit || 0) - (buyer.buyerProfile?.creditUsed || 0);
  const isSameState = (buyer.buyerProfile?.state || "") === sellerState;
  const gstLabel = isSameState ? "CGST + SGST" : "IGST";

  const fmt = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));

  const lookupPincode = async (pincode: string) => {
    if (!/^\d{6}$/.test(pincode)) return;
    setPincodeLoading(true);
    try {
      const res = await fetch(`/api/location/pincode/${pincode}`);
      const data = await res.json();
      if (data.valid) {
        setNewAddr((prev) => ({ ...prev, city: data.city, state: data.state }));
      }
    } finally {
      setPincodeLoading(false);
    }
  };

  const saveNewAddress = async () => {
    const res = await fetch("/api/profile/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddr),
    });
    if (res.ok) {
      router.refresh();
      setAddingAddress(false);
    }
  };

  const placeOrder = async () => {
    setPlacingOrder(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deliveryAddressId: selectedAddressId,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to place order");
      setOrderId(data.orderId);
      setOrderNumber(data.orderNumber);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleCreditPayment = async () => {
    if (!orderId) return;
    setPlacingOrder(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/pay-credit`, { method: "POST" });
      if (res.ok) {
        router.push(`/dashboard/orders/${orderId}`);
      } else {
        const d = await res.json();
        setError(d.error || "Credit payment failed");
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center gap-0">
        {["Delivery", "Review & GST", "Payment"].map((label, i) => {
          const num = i + 1;
          const done = step > num;
          const active = step === num;
          return (
            <div key={label} className="flex flex-1 items-center">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[var(--primary)] text-white" : active ? "border-2 border-[var(--primary)] text-[var(--primary)]" : "bg-[var(--bg-alt)] text-[var(--ink-muted)]"}`}>
                {done ? "✓" : num}
              </div>
              <span className={`ml-2 hidden text-sm md:block ${active ? "font-semibold" : "text-[var(--ink-muted)]"}`}>{label}</span>
              {i < 2 && <div className={`mx-3 h-px flex-1 ${step > num ? "bg-[var(--primary)]" : "bg-[var(--border-strong)]"}`} />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Delivery Address */}
      {step === 1 && (
        <div className="card p-6">
          <h2 className="font-display text-3xl">Delivery Address</h2>
          <div className="mt-5 space-y-3">
            {addresses.map((addr) => (
              <label key={addr.id} className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors ${selectedAddressId === addr.id ? "border-[var(--primary)] bg-[var(--primary-light)]" : "border-[color:var(--border)] hover:bg-[var(--bg-alt)]"}`}>
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={selectedAddressId === addr.id}
                  onChange={() => setSelectedAddressId(addr.id)}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-semibold">{addr.label}</p>
                  <p className="mt-1 text-[var(--ink-muted)]">{addr.fullAddress}</p>
                  <p className="text-[var(--ink-muted)]">{addr.city}, {addr.state} — {addr.pincode}</p>
                </div>
              </label>
            ))}

            {/* Add new address */}
            {addingAddress ? (
              <div className="rounded-xl border border-[color:var(--border)] p-5 space-y-3">
                <h3 className="font-semibold">New Address</h3>
                <input className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" placeholder="Label (e.g. Warehouse)" value={newAddr.label} onChange={e => setNewAddr(p => ({ ...p, label: e.target.value }))} />
                <input className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" placeholder="Pincode" maxLength={6} value={newAddr.pincode} onChange={e => setNewAddr(p => ({ ...p, pincode: e.target.value }))} onBlur={e => lookupPincode(e.target.value)} />
                <div className="grid gap-3 md:grid-cols-2">
                  <input className="rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" placeholder={pincodeLoading ? "Loading..." : "City"} value={newAddr.city} onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))} />
                  <input className="rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" placeholder="State" value={newAddr.state} onChange={e => setNewAddr(p => ({ ...p, state: e.target.value }))} />
                </div>
                <textarea className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" rows={2} placeholder="Full address" value={newAddr.fullAddress} onChange={e => setNewAddr(p => ({ ...p, fullAddress: e.target.value }))} />
                <div className="flex gap-3">
                  <button onClick={saveNewAddress} className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm text-white">Save Address</button>
                  <button onClick={() => setAddingAddress(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setAddingAddress(true)} className="flex items-center gap-2 rounded-xl border border-dashed border-[color:var(--border-strong)] p-4 text-sm text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] w-full">
                + Add New Address
              </button>
            )}
          </div>
          <button
            onClick={() => selectedAddressId && setStep(2)}
            disabled={!selectedAddressId}
            className="mt-6 rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50 hover:bg-[var(--primary-mid)]"
          >
            Continue →
          </button>
        </div>
      )}

      {/* Step 2: Order Review */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="card overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[var(--bg-alt)]">
                <tr>
                  {["Product", "HSN", "Qty", "Rate", "Taxable", `${isSameState ? "CGST" : "IGST"}`, `${isSameState ? "SGST" : ""}`, "Total"].filter(Boolean).map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => {
                  const taxable = item.qty * item.pricePerUnit;
                  const gstAmt = taxable * (item.product.gstRate / 100);
                  const halfGst = gstAmt / 2;
                  return (
                    <tr key={item.id} className="border-t border-[color:var(--border)]">
                      <td className="px-4 py-3">
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{item.product.variety}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{item.product.hsnCode}</td>
                      <td className="px-4 py-3">{item.qty} {item.product.unit}</td>
                      <td className="px-4 py-3">{fmt(item.pricePerUnit)}</td>
                      <td className="px-4 py-3">{fmt(taxable)}</td>
                      <td className="px-4 py-3 text-[var(--ink-muted)]">
                        {isSameState ? `${fmt(halfGst)} @${item.product.gstRate / 2}%` : `${fmt(gstAmt)} @${item.product.gstRate}%`}
                      </td>
                      {isSameState && <td className="px-4 py-3 text-[var(--ink-muted)]">{fmt(halfGst)} @{item.product.gstRate / 2}%</td>}
                      <td className="px-4 py-3 font-semibold">{fmt(taxable + gstAmt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="card p-5 text-sm max-w-sm ml-auto">
            <p className="text-xs text-[var(--ink-muted)] mb-3">Seller: {sellerState} · Buyer: {buyer.buyerProfile?.state} → {gstLabel}</p>
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-[var(--ink-muted)]">Subtotal</span><span>{fmt(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{gstLabel}</span><span>{fmt(gst)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--ink-muted)]">Delivery</span><span>{deliveryCharge === 0 ? "FREE" : fmt(deliveryCharge)}</span></div>
              <div className="flex justify-between border-t border-[color:var(--border)] pt-2 font-bold text-base">
                <span>Total</span><span className="text-[var(--primary)]">{fmt(total)}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="rounded-lg border border-[color:var(--border-strong)] px-5 py-3 text-sm">← Back</button>
            <button onClick={() => setStep(2.5 as any)} className="rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-mid)]">
              Continue to Payment →
            </button>
          </div>
        </div>
      )}

      {/* Step 2.5: Payment Method Selection (before placing order) */}
      {step === (2.5 as any) && !orderId && (
        <div className="card p-6 space-y-5">
          <h2 className="font-display text-3xl">Select Payment Method</h2>
          <div className="space-y-3">
            {[
              { value: "ONLINE", label: "💳 Pay Online", desc: "Razorpay — UPI, Cards, Net Banking. Instant confirmation." },
              ...(creditAvailable >= total ? [{ value: "CREDIT", label: "🏦 Use Credit Line", desc: `Available: ${fmt(creditAvailable)} · This order: ${fmt(total)} · After: ${fmt(creditAvailable - total)}` }] : []),
              { value: "NEFT", label: "🏦 NEFT / RTGS", desc: "Bank transfer. Bank details shared after order is placed." }
            ].map((opt) => (
              <label key={opt.value} className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors ${paymentMethod === opt.value ? "border-[var(--primary)] bg-[var(--primary-light)]" : "border-[color:var(--border)] hover:bg-[var(--bg-alt)]"}`}>
                <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value as any} onChange={() => setPaymentMethod(opt.value as any)} className="mt-1" />
                <div>
                  <p className="font-semibold text-sm">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="rounded-lg border border-[color:var(--border-strong)] px-5 py-3 text-sm">← Back</button>
            <button
              onClick={placeOrder}
              disabled={placingOrder}
              className="rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-mid)] disabled:opacity-60"
            >
              {placingOrder ? "Placing Order…" : "Place Order →"}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Payment Confirmation */}
      {step === 3 && orderId && orderNumber && (
        <div className="card p-8 text-center space-y-5">
          <div className="mx-auto h-16 w-16 rounded-full bg-[var(--primary-light)] flex items-center justify-center text-3xl">🌱</div>
          <div>
            <h2 className="font-display text-4xl">Order Placed!</h2>
            <p className="mt-2 text-[var(--ink-muted)]">Order number: <span className="font-semibold text-[var(--ink)]">{orderNumber}</span></p>
          </div>

          {paymentMethod === "ONLINE" && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Complete your payment to confirm the order:</p>
              <RazorpayButton orderId={orderId} buyer={{ name: buyer.name, email: buyer.email, phone: buyer.phone }} />
            </div>
          )}

          {paymentMethod === "CREDIT" && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--ink-muted)]">Click below to charge {fmt(total)} to your credit account.</p>
              <button
                onClick={handleCreditPayment}
                disabled={placingOrder}
                className="rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white"
              >
                {placingOrder ? "Processing…" : `Confirm — Pay ${fmt(total)} via Credit`}
              </button>
            </div>
          )}

          {paymentMethod === "NEFT" && (
            <div className="rounded-xl bg-[var(--bg-alt)] p-5 text-left text-sm space-y-2">
              <p className="font-semibold">Transfer to our bank account:</p>
              <p><span className="text-[var(--ink-muted)]">Bank:</span> {process.env.NEXT_PUBLIC_SELLER_BANK_NAME || "SeedVault Bank"}</p>
              <p><span className="text-[var(--ink-muted)]">Account:</span> {process.env.NEXT_PUBLIC_SELLER_ACCOUNT || "XXXX XXXX"}</p>
              <p><span className="text-[var(--ink-muted)]">IFSC:</span> {process.env.NEXT_PUBLIC_SELLER_IFSC || "BANK0000001"}</p>
              <p><span className="text-[var(--ink-muted)]">Reference:</span> <strong>{orderNumber}</strong></p>
              <p className="mt-3 text-xs text-[var(--ink-muted)]">Send confirmation screenshot to {process.env.NEXT_PUBLIC_SELLER_EMAIL || "info@seedvault.in"}</p>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <a href={`/dashboard/orders/${orderId}`} className="block text-sm text-[var(--primary)] underline mt-2">
            View Order Details →
          </a>
        </div>
      )}
    </div>
  );
}
