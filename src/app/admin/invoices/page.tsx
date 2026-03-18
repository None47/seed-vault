import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { Table } from "@/components/ui/Table";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminInvoicesPage() {
  const orders = await prisma.order.findMany({
    where: { paymentStatus: "PAID" },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <AppTopbar title="Invoices" />
      <div className="p-6">
        <Table
          headers={["Invoice #", "Order #", "Date", "Buyer", "Total", "Download"]}
          rows={orders.map((order) => [
            order.invoiceNumber || "Pending",
            order.orderNumber,
            new Date(order.createdAt).toLocaleDateString("en-GB"),
            order.buyerId,
            formatCurrency(order.total),
            <Link key={order.id} href={`/api/invoices/${order.id}`} className="text-primary">Download</Link>
          ])}
        />
      </div>
    </>
  );
}
