import Link from "next/link";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { RevenueCard } from "@/components/admin/RevenueCard";
import { StockAlert } from "@/components/admin/StockAlert";
import { Table } from "@/components/ui/Table";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const [orders, pendingKyc, activeBuyers, revenue, lowStockCount, overdueCount] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.user.count({ where: { role: "BUYER", status: "SUBMITTED" } }),
    prisma.user.count({ where: { role: "BUYER", status: "ACTIVE" } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } } }),
    prisma.product.count({ where: { stockQty: { lt: 100 } } }),
    prisma.creditTransaction.count({ where: { status: "OVERDUE" } })
  ]);

  const kycSubmissions = await prisma.user.findMany({
    where: { role: "BUYER", status: "SUBMITTED" },
    include: { buyerProfile: true, documents: true },
    take: 5,
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <AppTopbar title="Admin Dashboard" actionHref="/admin/products/new" actionLabel="Add Product +" />
      <div className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-4">
          <RevenueCard label="Today's Orders" value={orders.length} trend="+12% vs last month" />
          <RevenueCard label="Pending KYC" value={pendingKyc} trend="Needs action today" />
          <RevenueCard label="Active Buyers" value={activeBuyers} trend="+8% vs last month" />
          <RevenueCard label="This Month Revenue" value={revenue._sum.total || 0} trend="+18% vs last month" />
        </div>
        <div className="grid gap-4">
          {pendingKyc > 0 && <div className="rounded-2xl bg-[rgba(220,38,38,0.08)] p-4 text-sm">🔴 {pendingKyc} buyers pending KYC review <Link className="ml-2 text-primary" href="/admin/kyc">Review Now</Link></div>}
          {lowStockCount > 0 && <StockAlert count={lowStockCount} />}
          {overdueCount > 0 && <div className="rounded-2xl bg-[rgba(220,38,38,0.08)] p-4 text-sm">🔴 {overdueCount} credit payments overdue <Link className="ml-2 text-primary" href="/admin/credit">View Credit</Link></div>}
        </div>
        <Table
          headers={["Order #", "Buyer", "Date", "Items", "Total", "Payment", "Status", "View"]}
          rows={orders.map((order) => [
            order.orderNumber,
            order.buyerId,
            new Date(order.createdAt).toLocaleDateString("en-GB"),
            order.status,
            formatCurrency(order.total),
            order.paymentStatus,
            order.status,
            <Link key={order.id} href={`/admin/orders/${order.id}`} className="text-primary">View</Link>
          ])}
        />
        <Table
          headers={["Name", "Business", "GSTIN", "Submitted", "Review"]}
          rows={kycSubmissions.map((buyer) => [
            buyer.name,
            buyer.buyerProfile?.businessName,
            buyer.buyerProfile?.gstin,
            new Date(buyer.createdAt).toLocaleDateString("en-GB"),
            <Link key={buyer.id} href={`/admin/kyc/${buyer.id}`} className="text-primary">Review</Link>
          ])}
        />
      </div>
    </>
  );
}
