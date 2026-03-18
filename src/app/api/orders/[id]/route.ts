import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { notifyOrderDelivered, notifyOrderDispatched } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true, buyer: true } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.user.role !== "ADMIN" && order.buyerId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json(order);
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json();
  const order = await prisma.order.update({
    where: { id: params.id },
    data: {
      status: body.status,
      trackingNumber: body.trackingNumber,
      logisticsPartner: body.logisticsPartner,
      expectedDelivery: body.expectedDelivery ? new Date(body.expectedDelivery) : undefined,
      deliveredAt: body.status === "DELIVERED" ? new Date() : undefined
    },
    include: { buyer: true }
  });
  if (body.status === "DISPATCHED") {
    await notifyOrderDispatched(order.buyer, order);
  }
  if (body.status === "DELIVERED") {
    await notifyOrderDelivered(order.buyer, order.orderNumber);
  }
  return NextResponse.json(order);
}
