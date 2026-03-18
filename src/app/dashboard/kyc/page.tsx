import { AppTopbar } from "@/components/shared/AppTopbar";
import { KYCStatusCard } from "@/components/buyer/KYCStatusCard";
import { DocumentViewer } from "@/components/admin/DocumentViewer";
import { requireBuyer } from "@/lib/server";

export default async function BuyerKycPage() {
  const { buyer } = await requireBuyer();

  return (
    <>
      <AppTopbar title="KYC Status" />
      <div className="space-y-6 p-6">
        <KYCStatusCard approvedAt={buyer.buyerProfile?.approvedAt} rejectionReason={buyer.buyerProfile?.kycNotes} status={buyer.status} submittedAt={buyer.createdAt} />
        <DocumentViewer documents={buyer.documents} />
      </div>
    </>
  );
}
