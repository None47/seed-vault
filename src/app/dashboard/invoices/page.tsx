import Link from "next/link";
import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { Table } from "@/components/ui/Table";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function BuyerInvoicesPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");
  const orders = await prisma.order.findMany({ where: { buyerId: buyer.id, paymentStatus: "PAID" }, orderBy: { createdAt: "desc" } });

  return (
    <>
      <AppTopbar title="Invoices" />
      <div className="p-6">
        <Table
          headers={["Invoice #", "Order #", "Date", "Subtotal", "GST", "Total", "Download"]}
          rows={orders.map((order) => [
            order.invoiceNumber || "Pending",
            order.orderNumber,
            new Date(order.createdAt).toLocaleDateString("en-GB"),
            formatCurrency(order.subtotal),
            formatCurrency(order.gstAmount),
            formatCurrency(order.total),
            <Link key={order.id} href={`/api/invoices/${order.id}`} className="text-primary">Download PDF</Link>
          ])}
        />
      </div>
    </>
  );
}
