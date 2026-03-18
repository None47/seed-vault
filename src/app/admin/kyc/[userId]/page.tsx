import { notFound } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { DocumentViewer } from "@/components/admin/DocumentViewer";
import { KycActionPanel } from "@/components/admin/KycActionPanel";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function KycReviewPage({ params }: { params: { userId: string } }) {
  const buyer = await prisma.user.findUnique({
    where: { id: params.userId },
    include: { buyerProfile: true, documents: true }
  });
  if (!buyer) notFound();

  return (
    <>
      <AppTopbar title="Review KYC" />
      <div className="grid gap-6 p-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div>
          <DocumentViewer documents={buyer.documents} />
          <div className="mt-6 card p-5 text-sm text-[var(--ink-muted)]">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.08em]">Registered</p>
                <p className="mt-1 font-medium text-[var(--ink)]">{formatDate(buyer.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.08em]">Documents</p>
                <p className="mt-1 font-medium text-[var(--ink)]">{buyer.documents.length} uploaded</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.08em]">Status</p>
                <p className="mt-1 font-medium text-[var(--ink)]">{buyer.status}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card sticky top-24 p-5">
            <div className="space-y-5 text-sm">
              <div>
                <p className="text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Personal</p>
                <div className="mt-3 space-y-2">
                  <p><span className="font-medium text-[var(--ink)]">Name:</span> {buyer.name}</p>
                  <p><span className="font-medium text-[var(--ink)]">Email:</span> {buyer.email}</p>
                  <p><span className="font-medium text-[var(--ink)]">Phone:</span> {buyer.phone}</p>
                </div>
              </div>
              <div className="border-t border-[color:var(--border)] pt-5">
                <p className="text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Business</p>
                <div className="mt-3 space-y-2">
                  <p><span className="font-medium text-[var(--ink)]">Business:</span> {buyer.buyerProfile?.businessName}</p>
                  <p><span className="font-medium text-[var(--ink)]">Type:</span> {buyer.buyerProfile?.businessType}</p>
                  <p><span className="font-medium text-[var(--ink)]">GSTIN:</span> {buyer.buyerProfile?.gstin}</p>
                  <p><span className="font-medium text-[var(--ink)]">PAN:</span> {buyer.buyerProfile?.pan}</p>
                </div>
              </div>
              <div className="border-t border-[color:var(--border)] pt-5">
                <p className="text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">Location</p>
                <div className="mt-3 space-y-2">
                  <p>{buyer.buyerProfile?.address}</p>
                  <p>{buyer.buyerProfile?.city}, {buyer.buyerProfile?.state} {buyer.buyerProfile?.pincode}</p>
                </div>
              </div>
            </div>
          </div>
          <KycActionPanel
            approvedAt={buyer.buyerProfile?.approvedAt}
            creditLimit={buyer.buyerProfile?.creditLimit}
            rejectionReason={buyer.buyerProfile?.kycNotes}
            status={buyer.status}
            userId={buyer.id}
          />
        </div>
      </div>
    </>
  );
}
