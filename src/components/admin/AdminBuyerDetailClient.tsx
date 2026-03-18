"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type BuyerDetail = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  buyerProfile: {
    businessName: string;
    ownerName: string;
    gstin: string;
    pan: string;
    businessType: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    creditLimit: number;
    creditUsed: number;
    approvedAt: string | null;
    kycNotes: string | null;
  } | null;
  orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    total: number;
    createdAt: string;
  }>;
  creditTransactions: Array<{
    id: string;
    type: string;
    amount: number;
    status: string;
    dueDate: string | null;
    createdAt: string;
  }>;
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SUBMITTED: "bg-blue-100 text-blue-700",
  ACTIVE: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  SUSPENDED: "bg-gray-100 text-gray-700"
};

export function AdminBuyerDetailClient({ buyer }: { buyer: BuyerDetail }) {
  const router = useRouter();
  const [creditLimit, setCreditLimit] = useState(buyer.buyerProfile?.creditLimit || 0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  const fmt = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));
  const creditUsed = buyer.buyerProfile?.creditUsed || 0;
  const available = creditLimit - creditUsed;
  const utilPct = creditLimit > 0 ? (creditUsed / creditLimit) * 100 : 0;

  const updateCreditLimit = async () => {
    setSaving(true);
    try {
      await fetch(`/api/admin/credit/${buyer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creditLimit })
      });
      setSaved("Credit limit updated!");
      setTimeout(() => { setSaved(""); router.refresh(); }, 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-4xl">{buyer.name}</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">{buyer.buyerProfile?.businessName} · {buyer.buyerProfile?.businessType}</p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${STATUS_COLORS[buyer.status] || ""}`}>
            {buyer.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Info */}
        <div className="card p-5 text-sm space-y-3">
          <p className="font-semibold text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Business Details</p>
          <div className="space-y-2 mt-3">
            <p><span className="font-medium w-28 inline-block">Owner:</span> {buyer.buyerProfile?.ownerName}</p>
            <p><span className="font-medium w-28 inline-block">GSTIN:</span> <code className="font-mono text-xs">{buyer.buyerProfile?.gstin}</code></p>
            <p><span className="font-medium w-28 inline-block">PAN:</span> <code className="font-mono text-xs">{buyer.buyerProfile?.pan}</code></p>
            <p><span className="font-medium w-28 inline-block">Phone:</span> {buyer.phone}</p>
            <p><span className="font-medium w-28 inline-block">Email:</span> {buyer.email}</p>
            <p><span className="font-medium w-28 inline-block">Address:</span> {buyer.buyerProfile?.address}, {buyer.buyerProfile?.city}, {buyer.buyerProfile?.state} {buyer.buyerProfile?.pincode}</p>
            <p><span className="font-medium w-28 inline-block">Registered:</span> {new Date(buyer.createdAt).toLocaleDateString("en-GB")}</p>
          </div>
          {buyer.buyerProfile?.kycNotes && (
            <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              <p className="font-semibold">KYC Notes:</p>
              <p className="mt-1">{buyer.buyerProfile.kycNotes}</p>
            </div>
          )}
        </div>

        {/* Credit Management */}
        <div className="card p-5">
          <p className="font-semibold text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Credit Account</p>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--ink-muted)]">Credit Limit</span>
              <span className="font-semibold">{fmt(creditLimit)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--ink-muted)]">Used</span>
              <span className="font-semibold text-red-600">{fmt(creditUsed)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[var(--ink-muted)]">Available</span>
              <span className="font-semibold text-green-600">{fmt(available)}</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-alt)]">
              <div
                className={`h-2 rounded-full ${utilPct > 90 ? "bg-red-500" : utilPct > 70 ? "bg-amber-400" : "bg-green-500"}`}
                style={{ width: `${Math.min(100, utilPct)}%` }}
              />
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <input
              type="number"
              className="flex-1 rounded-lg border border-[color:var(--border-strong)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              value={creditLimit}
              onChange={(e) => setCreditLimit(Number(e.target.value))}
            />
            <button
              onClick={updateCreditLimit}
              disabled={saving}
              className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--primary-mid)] disabled:opacity-60"
            >
              {saving ? "Saving…" : "Update"}
            </button>
          </div>
          {saved && <p className="mt-2 text-xs text-green-600">✓ {saved}</p>}
          <div className="mt-3">
            <Link href={`/admin/kyc/${buyer.id}`} className="text-sm text-[var(--primary)] hover:underline">
              View KYC Documents →
            </Link>
          </div>
        </div>
      </div>

      {/* Order History */}
      <div className="card overflow-hidden">
        <div className="border-b border-[color:var(--border)] px-5 py-4">
          <h3 className="font-display text-2xl">Order History</h3>
        </div>
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--bg-alt)]">
            <tr>
              {["Order #", "Date", "Total", "Payment", "Status", "View"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buyer.orders.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--ink-muted)]">No orders yet</td></tr>
            ) : buyer.orders.map((order) => (
              <tr key={order.id} className="border-t border-[color:var(--border)]">
                <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                <td className="px-4 py-3 text-[var(--ink-muted)]">{new Date(order.createdAt).toLocaleDateString("en-GB")}</td>
                <td className="px-4 py-3 font-medium">{fmt(order.total)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${order.paymentStatus === "PAID" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${order.status === "DELIVERED" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="text-[var(--primary)] hover:underline">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
