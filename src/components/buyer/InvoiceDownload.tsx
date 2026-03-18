import Link from "next/link";

export function InvoiceDownload({ orderId }: { orderId: string }) {
  return (
    <Link href={`/api/invoices/${orderId}`} className="inline-flex rounded-lg bg-primary px-4 py-3 text-sm text-white">
      Download GST Invoice PDF
    </Link>
  );
}
