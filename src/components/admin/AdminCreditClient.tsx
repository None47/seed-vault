"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type CreditTransaction = {
  id: string;
  type: string;
  amount: number;
  status: string;
  dueDate: string | null;
  createdAt: string;
};

type BuyerCredit = {
  id: string;
  name: string;
  buyerProfile: {
    businessName: string;
    creditLimit: number;
    creditUsed: number;
  } | null;
  creditTransactions: CreditTransaction[];
};

export function AdminCreditClient({ buyers }: { buyers: BuyerCredit[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newLimit, setNewLimit] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const fmt = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));

  const updateLimit = async (buyerId: string) => {
    setSaving(buyerId);
    try {
      await fetch(`/api/admin/credit/${buyerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creditLimit: newLimit[buyerId] })
      });
      setEditingId(null);
      router.refresh();
    } finally {
      setSaving(null);
    }
  };

  const totalOverdue = buyers.reduce((sum, b) => {
    return sum + b.creditTransactions
      .filter(t => t.status === "OVERDUE")
      .reduce((s, t) => s + t.amount, 0);
  }, 0);

  const totalExposed = buyers.reduce((sum, b) => sum + (b.buyerProfile?.creditUsed || 0), 0);

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-[var(--ink-muted)]">Active Credit Buyers</p>
          <p className="mt-3 font-display text-4xl">{buyers.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--ink-muted)]">Total Credit Deployed</p>
          <p className="mt-3 font-display text-3xl text-[var(--primary)]">{fmt(totalExposed)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--ink-muted)]">Total Overdue</p>
          <p className={`mt-3 font-display text-3xl ${totalOverdue > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(totalOverdue)}</p>
        </div>
      </div>

      {/* Credit Table */}
      <div className="overflow-hidden rounded-xl border border-[color:var(--border)] bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--bg-alt)]">
            <tr>
              {["Buyer", "Credit Limit", "Used", "Available", "Utilization", "Overdue", "Actions"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buyers.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-[var(--ink-muted)]">No active buyers with credit</td></tr>
            )}
            {buyers.map((buyer) => {
              const limit = buyer.buyerProfile?.creditLimit || 0;
              const used = buyer.buyerProfile?.creditUsed || 0;
              const available = limit - used;
              const utilPct = limit > 0 ? (used / limit) * 100 : 0;
              const overdue = buyer.creditTransactions
                .filter(t => t.status === "OVERDUE")
                .reduce((s, t) => s + t.amount, 0);

              return (
                <tr key={buyer.id} className="border-t border-[color:var(--border)] hover:bg-[var(--bg)]">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{buyer.name}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{buyer.buyerProfile?.businessName}</p>
                  </td>
                  <td className="px-4 py-3">
                    {editingId === buyer.id ? (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          className="w-28 rounded border px-2 py-1 text-sm"
                          value={newLimit[buyer.id] ?? limit}
                          onChange={(e) => setNewLimit(prev => ({ ...prev, [buyer.id]: Number(e.target.value) }))}
                        />
                        <button
                          onClick={() => updateLimit(buyer.id)}
                          disabled={saving === buyer.id}
                          className="rounded bg-[var(--primary)] px-2 py-1 text-xs text-white"
                        >
                          {saving === buyer.id ? "…" : "Save"}
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-xs text-[var(--ink-muted)]">✕</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(buyer.id);
                          setNewLimit(prev => ({ ...prev, [buyer.id]: limit }));
                        }}
                        className="font-medium hover:text-[var(--primary)]"
                      >
                        {fmt(limit)} ✎
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-red-600 font-medium">{fmt(used)}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{fmt(available)}</td>
                  <td className="px-4 py-3">
                    <div className="min-w-[80px]">
                      <p className="text-xs text-[var(--ink-muted)]">{utilPct.toFixed(0)}%</p>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-[var(--bg-alt)]">
                        <div
                          className={`h-1.5 rounded-full ${utilPct > 90 ? "bg-red-500" : utilPct > 70 ? "bg-amber-400" : "bg-green-500"}`}
                          style={{ width: `${Math.min(100, utilPct)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {overdue > 0 ? (
                      <span className="font-semibold text-red-600">{fmt(overdue)}</span>
                    ) : (
                      <span className="text-green-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/buyers/${buyer.id}`} className="text-[var(--primary)] text-xs hover:underline">
                      View Buyer
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
