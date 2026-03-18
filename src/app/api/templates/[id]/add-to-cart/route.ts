import { NextResponse } from "next/server";
import { requireActiveBuyer, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { calculatePrice } from "@/lib/pricing";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const buyer = await requireActiveBuyer();
    const template = await prisma.orderTemplate.findFirst({
      where: { id: params.id, buyerId: buyer.id },
      include: { items: true }
    });

    if (!template) {
      return NextResponse.json({ error: "Template not found" }, { status: 404 });
    }

    let cart = await prisma.cart.findUnique({
      where: { buyerId: buyer.id },
      include: { items: true }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { buyerId: buyer.id },
        include: { items: true }
      });
    }

    for (const templateItem of template.items) {
      const product = await prisma.product.findUnique({ where: { id: templateItem.productId } });
      if (!product || !product.isActive) continue;
      const pricing = calculatePrice(product, templateItem.qty);
      const existing = cart.items.find((item) => item.productId === product.id);
      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: { qty: existing.qty + templateItem.qty, pricePerUnit: pricing.pricePerUnit }
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            qty: templateItem.qty,
            pricePerUnit: pricing.pricePerUnit
          }
        });
      }
    }

    return NextResponse.json({ success: true, cartId: cart.id });
  } catch (error) {
    return handleApiError(error);
  }
}
