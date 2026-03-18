import { NextResponse } from "next/server";
import { requireAuth, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { sanitizeText } from "@/lib/sanitize";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const order = await prisma.order.findUnique({
      where: { id: params.id }
    });

    if (!order || (user.role !== "ADMIN" && order.buyerId !== user.id)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const notes = await prisma.orderNote.findMany({
      where: { orderId: params.id },
      include: { user: true },
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json({ notes });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { buyer: true }
    });

    if (!order || (user.role !== "ADMIN" && order.buyerId !== user.id)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const message = sanitizeText(body.message || "", 1000);
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const note = await prisma.orderNote.create({
      data: {
        orderId: order.id,
        userId: user.id,
        message,
        isAdmin: user.role === "ADMIN"
      }
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
