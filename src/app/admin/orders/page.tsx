import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { Table } from "@/components/ui/Table";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { buyer: { include: { buyerProfile: true } }, items: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <AppTopbar title="Orders" />
      <div className="p-6">
        <Table
          headers={["Order #", "Buyer", "Date", "Items", "Total", "Payment Status", "Order Status", "Actions"]}
          rows={orders.map((order) => [
            order.orderNumber,
            order.buyer.buyerProfile?.businessName || order.buyer.name,
            new Date(order.createdAt).toLocaleDateString("en-GB"),
            order.items.length,
            formatCurrency(order.total),
            order.paymentStatus,
            order.status,
            <Link key={order.id} href={`/admin/orders/${order.id}`} className="text-primary">View & Process</Link>
          ])}
        />
      </div>
    </>
  );
}
