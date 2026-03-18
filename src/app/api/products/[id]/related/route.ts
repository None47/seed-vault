import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const orderItems = await prisma.orderItem.findMany({
    where: { productId: params.id },
    select: { orderId: true }
  });

  const orderIds = orderItems.map((item) => item.orderId);
  if (!orderIds.length) {
    const fallback = await prisma.product.findMany({
      where: { isActive: true, id: { not: params.id } },
      take: 3,
      orderBy: { isFeatured: "desc" }
    });
    return NextResponse.json({ products: fallback });
  }

  const coOrdered = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      orderId: { in: orderIds },
      productId: { not: params.id }
    },
    _count: { productId: true },
    orderBy: {
      _count: { productId: "desc" }
    },
    take: 3
  });

  const products = await prisma.product.findMany({
    where: { id: { in: coOrdered.map((item) => item.productId) }, isActive: true }
  });

  return NextResponse.json({ products });
}
