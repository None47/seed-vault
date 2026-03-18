import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { generateCSV } from "@/lib/csv";

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const orderIds = Array.isArray(body.orderIds) ? body.orderIds.filter(Boolean) : [];
    const action = String(body.action || "");

    if (!orderIds.length) {
      return NextResponse.json({ error: "No orders selected" }, { status: 400 });
    }

    if (action === "confirm") {
      const result = await prisma.order.updateMany({
        where: { id: { in: orderIds }, status: OrderStatus.PENDING },
        data: { status: OrderStatus.CONFIRMED }
      });
      return NextResponse.json({ success: true, updated: result.count });
    }

    if (action === "processing") {
      const result = await prisma.order.updateMany({
        where: { id: { in: orderIds } },
        data: { status: OrderStatus.PROCESSING }
      });
      return NextResponse.json({ success: true, updated: result.count });
    }

    if (action === "export") {
      const orders = await prisma.order.findMany({
        where: { id: { in: orderIds } },
        include: {
          buyer: {
            include: { buyerProfile: true }
          }
        }
      });
      const csv = generateCSV(
        orders.map((order) => ({
          orderNumber: order.orderNumber,
          buyer: order.buyer.buyerProfile?.businessName || order.buyer.name,
          total: order.total,
          paymentStatus: order.paymentStatus,
          status: order.status,
          createdAt: order.createdAt.toISOString()
        })),
        [
          { key: "orderNumber", label: "Order Number" },
          { key: "buyer", label: "Buyer" },
          { key: "total", label: "Total" },
          { key: "paymentStatus", label: "Payment Status" },
          { key: "status", label: "Order Status" },
          { key: "createdAt", label: "Created At" }
        ]
      );

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="orders-export.csv"'
        }
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    return handleApiError(error);
  }
}
