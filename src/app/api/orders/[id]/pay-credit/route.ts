import { NextResponse } from "next/server";
import { CreditStatus, CreditType } from "@prisma/client";
import { getAuthSession } from "@/lib/auth";
import { generateInvoice } from "@/lib/invoice";
import { notifyAdmin, notifyOrderConfirmed } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user?.id || session.user.role !== "BUYER") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { buyer: { include: { buyerProfile: true } }, items: true }
  });
  if (!order || order.buyerId !== session.user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const available = (order.buyer.buyerProfile?.creditLimit || 0) - (order.buyer.buyerProfile?.creditUsed || 0);
  if (available < order.total) return NextResponse.json({ error: "Insufficient credit" }, { status: 400 });

  const [updatedOrder] = await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "PAID", paymentMethod: "CREDIT", creditUsed: true, status: "CONFIRMED" }
    }),
    prisma.buyerProfile.update({
      where: { userId: order.buyerId },
      data: { creditUsed: { increment: order.total } }
    }),
    prisma.creditTransaction.create({
      data: {
        buyerId: order.buyerId,
        orderId: order.id,
        type: CreditType.ORDER_CHARGED,
        amount: order.total,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: CreditStatus.PENDING
      }
    })
  ]);

  const invoice = await generateInvoice(order.id);
  await notifyOrderConfirmed(order.buyer, updatedOrder, order.items || []);
  await notifyAdmin("Credit order confirmed", `${order.orderNumber} paid using buyer credit.`);
  return NextResponse.json({ success: true, invoiceUrl: invoice.invoiceUrl });
}
