import Link from "next/link";
import { Table } from "@/components/ui/Table";

export function KYCQueue({ buyers }: { buyers: any[] }) {
  return (
    <Table
      headers={["Name", "Business", "Type", "GSTIN", "Submitted", "Docs", "Status", "Action"]}
      rows={buyers.map((buyer) => [
        buyer.name,
        buyer.buyerProfile?.businessName,
        buyer.buyerProfile?.businessType,
        buyer.buyerProfile?.gstin,
        new Date(buyer.createdAt).toLocaleDateString("en-GB"),
        buyer.documents?.length || 0,
        buyer.status,
        <Link key={buyer.id} href={`/admin/kyc/${buyer.id}`} className="text-primary">Review</Link>
      ])}
    />
  );
}
