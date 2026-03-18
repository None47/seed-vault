import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { generateInvoice } from "@/lib/invoice";
import { notifyAdmin, notifyOrderConfirmed } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logger } from "@/lib/logger";

const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  orderId: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = verifyPaymentSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = parsed.data;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "").update(`${razorpayOrderId}|${razorpayPaymentId}`).digest("hex");
    if (expected !== razorpaySignature) {
      logger.warn("Payment failed", { orderId, reason: "Invalid signature" });
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { buyer: true }
    });
    if (!existingOrder || existingOrder.buyerId !== session.user.id) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (existingOrder.paymentStatus === "PAID") return NextResponse.json({ success: true, invoiceUrl: existingOrder.invoiceUrl }, { status: 200 });

    const order = await prisma.order.update({
      where: { id: existingOrder.id },
      data: {
        paymentStatus: "PAID",
        paymentMethod: "ONLINE",
        razorpayOrderId,
        razorpayPaymentId,
        status: "CONFIRMED"
      },
      include: { buyer: true, items: true }
    });

    const invoice = await generateInvoice(order.id);
    await notifyOrderConfirmed(order.buyer, order, order.items);
    await notifyAdmin("Order paid online", `${order.orderNumber} has been paid through Razorpay.`);
    logger.info("Payment success", { orderId: order.id, razorpayPaymentId, amount: order.total });
    return NextResponse.json({ success: true, invoiceUrl: invoice.invoiceUrl });
  } catch (error) {
    logger.error("Payment verify API error", error, { route: "/api/payments/verify" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Payment verification failed" }, { status: 500 });
  }
}
