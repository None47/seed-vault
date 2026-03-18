import { NextResponse } from "next/server";
import { CreditStatus, CreditType } from "@prisma/client";
import { getAuthSession } from "@/lib/auth";
import { notifyCreditReplenished } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: { buyerId: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { amount, orderId } = await request.json();

  const [profile] = await prisma.$transaction([
    prisma.buyerProfile.update({
      where: { userId: params.buyerId },
      data: { creditUsed: { decrement: amount } }
    }),
    prisma.creditTransaction.create({
      data: {
        buyerId: params.buyerId,
        orderId,
        type: CreditType.PAYMENT_RECEIVED,
        amount,
        status: CreditStatus.PAID,
        paidAt: new Date()
      }
    })
  ]);

  const buyer = await prisma.user.findUnique({ where: { id: params.buyerId } });
  if (buyer) {
    await notifyCreditReplenished(buyer, amount, Math.max(profile.creditLimit - profile.creditUsed, 0));
  }
  return NextResponse.json({ success: true });
}
