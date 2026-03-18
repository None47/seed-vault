import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { razorpay } from "@/lib/razorpay";
import { z } from "zod";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

const createPaymentSchema = z.object({
  orderId: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const limited = await enforceRateLimit(rateLimits.createOrderPayment, session.user.id);
    if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });
    const parsed = createPaymentSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    const { orderId } = parsed.data;
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.buyerId !== session.user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!razorpay) return NextResponse.json({ error: "Razorpay not configured" }, { status: 500 });
    if (order.paymentStatus === "PAID") return NextResponse.json({ error: "Order already paid" }, { status: 400 });

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: "INR",
      receipt: order.orderNumber
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: razorpayOrder.id }
    });

    return NextResponse.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency
    });
  } catch (error) {
    logger.error("Create Razorpay order error", error, { route: "/api/payments/create-order" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create payment order" }, { status: 500 });
  }
}
