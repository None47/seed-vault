"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type OrderItem = {
  id: string;
  productName: string;
  variety: string;
  hsnCode: string;
  qty: number;
  unit: string;
  pricePerUnit: number;
  gstRate: number;
  subtotal: number;
  gstAmount: number;
  total: number;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  subtotal: number;
  gstAmount: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  trackingNumber: string | null;
  logisticsPartner: string | null;
  expectedDelivery: string | null;
  invoiceUrl: string | null;
  buyer: {
    name: string;
    email: string;
    phone: string;
    buyerProfile: { businessName: string; gstin: string } | null;
  };
  items: OrderItem[];
};

const STATUS_FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED"];
const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  DISPATCHED: "bg-orange-100 text-orange-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export function AdminOrderDetailClient({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
  const [logisticsPartner, setLogisticsPartner] = useState(order.logisticsPartner || "");
  const [expectedDelivery, setExpectedDelivery] = useState(
    order.expectedDelivery ? order.expectedDelivery.split("T")[0] : ""
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fmt = (n: number) =>
    "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, trackingNumber, logisticsPartner, expectedDelivery }),
      });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        router.refresh();
      }, 1500);
    } finally {
      setSaving(false);
    }
  };

  const isSameState = order.buyer.buyerProfile?.gstin?.slice(0, 2) === process.env.NEXT_PUBLIC_SELLER_STATE_CODE;

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-4xl">{order.orderNumber}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Payment: {order.paymentMethod || "Pending"} ·{" "}
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[order.paymentStatus] || "bg-gray-100 text-gray-700"}`}>
                {order.paymentStatus}
              </span>
            </p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${STATUS_COLORS[order.status] || ""}`}>
            {order.status}
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-6 flex items-center gap-0">
          {STATUS_FLOW.map((s, i) => {
            const done = STATUS_FLOW.indexOf(order.status) >= i;
            return (
              <div key={s} className="flex flex-1 items-center">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[var(--primary)] text-white" : "bg-[var(--bg-alt)] text-[var(--ink-muted)]"}`}>
                  {i + 1}
                </div>
                <div className="mx-1 hidden text-[10px] text-[var(--ink-muted)] md:block">{s}</div>
                {i < STATUS_FLOW.length - 1 && (
                  <div className={`h-px flex-1 ${done && STATUS_FLOW.indexOf(order.status) > i ? "bg-[var(--primary)]" : "bg-[var(--border-strong)]"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Buyer Info */}
        <div className="card p-5 text-sm">
          <p className="font-semibold text-[var(--ink-muted)] uppercase tracking-[0.08em] text-xs">Buyer Information</p>
          <div className="mt-4 space-y-2">
            <p><span className="font-medium">Name:</span> {order.buyer.name}</p>
            <p><span className="font-medium">Business:</span> {order.buyer.buyerProfile?.businessName}</p>
            <p><span className="font-medium">GSTIN:</span> {order.buyer.buyerProfile?.gstin}</p>
            <p><span className="font-medium">Phone:</span> {order.buyer.phone}</p>
            <p><span className="font-medium">Email:</span> {order.buyer.email}</p>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="card p-5 text-sm">
          <p className="font-semibold text-[var(--ink-muted)] uppercase tracking-[0.08em] text-xs">Delivery Address</p>
          <p className="mt-4 leading-7 text-[var(--ink-soft)]">
            {order.deliveryAddress}<br />
            {order.deliveryCity}, {order.deliveryState} — {order.deliveryPincode}
          </p>
          {order.trackingNumber && (
            <p className="mt-3 text-sm text-[var(--primary)]">
              📦 {order.logisticsPartner} · {order.trackingNumber}
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--bg-alt)] text-left">
            <tr>
              {["Product", "Variety", "HSN", "Qty", "Unit", "Rate (₹)", "Taxable", "GST%", "GST Amt", "Total"].map(h => (
                <th key={h} className="px-4 py-3 font-semibold text-[var(--ink-muted)] text-xs uppercase tracking-[0.06em]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-t border-[color:var(--border)]">
                <td className="px-4 py-3 font-medium">{item.productName}</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{item.variety}</td>
                <td className="px-4 py-3 font-mono text-xs">{item.hsnCode}</td>
                <td className="px-4 py-3">{item.qty}</td>
                <td className="px-4 py-3">{item.unit}</td>
                <td className="px-4 py-3">{fmt(item.pricePerUnit)}</td>
                <td className="px-4 py-3">{fmt(item.subtotal)}</td>
                <td className="px-4 py-3">{item.gstRate}%</td>
                <td className="px-4 py-3">{fmt(item.gstAmount)}</td>
                <td className="px-4 py-3 font-semibold">{fmt(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* GST Summary */}
      <div className="card p-6">
        <p className="font-semibold text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">GST Summary</p>
        <div className="mt-4 max-w-sm space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Taxable value</span>
            <span className="font-medium">{fmt(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Total GST</span>
            <span className="font-medium">{fmt(order.gstAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--ink-muted)]">Delivery</span>
            <span className="font-medium">{order.deliveryCharge === 0 ? "FREE" : fmt(order.deliveryCharge)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-{fmt(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[color:var(--border)] pt-3 text-base font-bold">
            <span>Grand Total</span>
            <span className="text-[var(--primary)]">{fmt(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <div className="card p-6">
        <p className="font-semibold text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Order Actions</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]">Status</label>
            <select
              className="w-full rounded-lg border border-[color:var(--border-strong)] bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={order.status === "CANCELLED" || order.status === "DELIVERED"}
            >
              {STATUS_FLOW.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]">Tracking Number</label>
            <input
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="e.g. DTDC12345678"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]">Logistics Partner</label>
            <input
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="e.g. DTDC, Delhivery"
              value={logisticsPartner}
              onChange={(e) => setLogisticsPartner(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--ink-muted)]">Expected Delivery</label>
            <input
              type="date"
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              value={expectedDelivery}
              onChange={(e) => setExpectedDelivery(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={handleUpdate}
            disabled={saving}
            className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-mid)] disabled:opacity-60 transition-colors"
          >
            {saving ? "Updating…" : saved ? "✓ Updated!" : "Update Status"}
          </button>
          <Link
            href={`/api/invoices/${order.id}`}
            target="_blank"
            className="rounded-lg border border-[color:var(--border-strong)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--bg-alt)] transition-colors"
          >
            📄 Download Invoice
          </Link>
        </div>
      </div>
    </div>
  );
}
