import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export function KYCStatusCard({
  status,
  submittedAt,
  approvedAt,
  rejectionReason
}: {
  status: string;
  submittedAt?: string | Date | null;
  approvedAt?: string | Date | null;
  rejectionReason?: string | null;
}) {
  const config = {
    PENDING: {
      icon: "📋",
      title: "Complete your KYC to start ordering",
      body: "Upload your business documents to get verified for wholesale ordering access.",
      tone: "bg-yellow-50"
    },
    SUBMITTED: {
      icon: "🔍",
      title: "Documents under review",
      body: "We'll notify you within 24 hours via email after our compliance team completes verification.",
      tone: "bg-blue-50"
    },
    ACTIVE: {
      icon: "✅",
      title: "KYC verified",
      body: "Your account has been approved. You can now browse, place bulk orders, and download GST invoices.",
      tone: "bg-green-50"
    },
    REJECTED: {
      icon: "❌",
      title: "Application not approved",
      body: "Your previous submission needs changes before access can be activated.",
      tone: "bg-red-50"
    }
  } as const;

  const current = config[status as keyof typeof config] || config.PENDING;

  return (
    <div className={`card mx-auto max-w-2xl p-8 ${current.tone}`}>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-sm">{current.icon}</div>
        <p className="section-label mt-6">KYC Status</p>
        <h2 className="text-4xl">{current.title}</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--ink-muted)]">{current.body}</p>

        <div className="mt-8 flex items-center gap-3 text-xs font-semibold text-[var(--ink-muted)]">
          {["Register", "Upload Docs", "Under Review", "Approved"].map((step, index) => (
            <div key={step} className="flex items-center gap-3">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full ${index <= (status === "PENDING" ? 1 : status === "SUBMITTED" ? 2 : 3) ? "bg-[var(--primary)] text-white" : "bg-white text-[var(--ink-muted)]"}`}>
                {index + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>

        {submittedAt ? <p className="mt-6 text-sm text-[var(--ink-muted)]">Submitted on {formatDate(submittedAt)}</p> : null}
        {approvedAt ? <p className="mt-2 text-sm text-[var(--success)]">Verified on {formatDate(approvedAt)}</p> : null}
        {rejectionReason ? <div className="mt-6 w-full rounded-xl bg-red-50 p-4 text-left text-sm text-red-700">Reason: {rejectionReason}</div> : null}

        {status !== "ACTIVE" ? (
          <Link className="mt-8" href="/dashboard/kyc">
            <Button size="lg" type="button">
              {status === "REJECTED" ? "Resubmit Documents →" : "Upload Documents →"}
            </Button>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
