"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatCurrency, formatDate } from "@/lib/utils";

export function KycActionPanel({
  userId,
  status,
  approvedAt,
  creditLimit,
  rejectionReason
}: {
  userId: string;
  status: string;
  approvedAt?: string | Date | null;
  creditLimit?: number;
  rejectionReason?: string | null;
}) {
  const [limit, setLimit] = useState(creditLimit || 0);
  const [reason, setReason] = useState(rejectionReason || "");
  const [showReject, setShowReject] = useState(status === "REJECTED");
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const submit = async (action: "approve" | "reject") => {
    try {
      setLoading(action);
      setError("");
      const response = await fetch(`/api/admin/kyc/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          creditLimit: limit,
          reason
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to update KYC");
      }

      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to update KYC");
    } finally {
      setLoading(null);
    }
  };

  if (status === "ACTIVE") {
    return (
      <div className="card p-5">
        <span className="badge-active">Verified on {approvedAt ? formatDate(approvedAt) : "approved"}</span>
        <p className="mt-4 text-sm text-[var(--ink-muted)]">Approved credit limit</p>
        <p className="mt-2 font-display text-4xl">{formatCurrency(creditLimit || 0)}</p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-[var(--ink)]">Set Credit Limit</p>
      <div className="mt-4">
        <Input type="number" value={limit} onChange={(event) => setLimit(Number(event.target.value))} />
      </div>

      <Button className="mt-5 w-full justify-center" disabled={loading !== null} onClick={() => submit("approve")} size="lg" type="button">
        {loading === "approve" ? "Approving..." : "✓ Approve Buyer"}
      </Button>

      <Button className="mt-3 w-full justify-center border border-red-200 bg-red-50 text-red-600 hover:bg-red-100" disabled={loading !== null} onClick={() => setShowReject((current) => !current)} size="lg" type="button" variant="ghost">
        ✗ Reject Application
      </Button>

      {showReject ? (
        <div className="mt-4 space-y-3">
          <textarea className="min-h-[120px]" placeholder="Write rejection reason" value={reason} onChange={(event) => setReason(event.target.value)} />
          <Button className="w-full justify-center" disabled={loading !== null || !reason.trim()} onClick={() => submit("reject")} size="lg" type="button" variant="danger">
            {loading === "reject" ? "Rejecting..." : "Confirm Rejection"}
          </Button>
        </div>
      ) : null}

      {status === "REJECTED" && rejectionReason ? <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{rejectionReason}</div> : null}
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
