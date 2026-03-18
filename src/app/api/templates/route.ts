import { NextResponse } from "next/server";
import { requireActiveBuyer, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { sanitizeText } from "@/lib/sanitize";

export async function GET() {
  try {
    const buyer = await requireActiveBuyer();
    const templates = await prisma.orderTemplate.findMany({
      where: { buyerId: buyer.id },
      include: {
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: { updatedAt: "desc" }
    });

    return NextResponse.json({ templates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const buyer = await requireActiveBuyer();
    const body = await request.json().catch(() => ({}));
    const name = sanitizeText(body.name || "Saved Order", 100);
    const cart = await prisma.cart.findUnique({
      where: { buyerId: buyer.id },
      include: { items: true }
    });

    if (!cart?.items.length) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const template = await prisma.orderTemplate.create({
      data: {
        buyerId: buyer.id,
        name,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            qty: item.qty
          }))
        }
      },
      include: { items: true }
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
