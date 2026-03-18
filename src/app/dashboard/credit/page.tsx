import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { CreditMeter } from "@/components/buyer/CreditMeter";
import { requireBuyer } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function CreditPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");
  const transactions = await prisma.creditTransaction.findMany({ where: { buyerId: buyer.id }, orderBy: { createdAt: "desc" } });
  const overdue = transactions.filter((item) => item.status === "OVERDUE");
  let runningBalance = 0;
  const statement = [...transactions].reverse().map((transaction) => {
    const isDebit = transaction.type === "ORDER_CHARGED" || transaction.type === "LIMIT_DECREASED";
    runningBalance += isDebit ? transaction.amount : -transaction.amount;
    return {
      ...transaction,
      balance: runningBalance
    };
  }).reverse();

  return (
    <>
      <AppTopbar title="Credit Account" />
      <div className="space-y-6 p-6">
        <CreditMeter limit={buyer.buyerProfile?.creditLimit || 0} used={buyer.buyerProfile?.creditUsed || 0} />
        {overdue.length ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-700">Outstanding dues require attention</p>
            <div className="mt-3 space-y-2 text-sm text-red-700">
              {overdue.map((item) => (
                <p key={item.id}>
                  {item.orderId || item.id}: {formatCurrency(item.amount)} due {item.dueDate ? formatDate(item.dueDate) : "now"}
                </p>
              ))}
            </div>
          </div>
        ) : null}
        <div className="card overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--bg-alt)] text-left">
              <tr>
                {["Date", "Description", "Order #", "Debit", "Credit", "Balance", "Status"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {statement.map((item) => {
                const isDebit = item.type === "ORDER_CHARGED" || item.type === "LIMIT_DECREASED";
                return (
                  <tr key={item.id} className="border-t border-[color:var(--border)]">
                    <td className="px-4 py-3">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3">{item.type.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3">{item.orderId || "-"}</td>
                    <td className="px-4 py-3 text-red-600">{isDebit ? formatCurrency(item.amount) : "-"}</td>
                    <td className="px-4 py-3 text-green-600">{!isDebit ? formatCurrency(item.amount) : "-"}</td>
                    <td className="px-4 py-3">{formatCurrency(item.balance)}</td>
                    <td className="px-4 py-3">{item.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
