import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const startDate = new Date(request.nextUrl.searchParams.get("startDate") || "1970-01-01");
    const endDate = new Date(request.nextUrl.searchParams.get("endDate") || new Date().toISOString());

    const [orders, products, buyers] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: startDate, lte: endDate } },
        include: {
          items: true,
          buyer: { include: { buyerProfile: true } }
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.product.findMany({
        include: {
          orderItems: true
        }
      }),
      prisma.user.findMany({
        where: { role: "BUYER" },
        include: { buyerProfile: true, orders: true }
      })
    ]);

    return NextResponse.json({ orders, products, buyers });
  } catch (error) {
    return handleApiError(error);
  }
}
