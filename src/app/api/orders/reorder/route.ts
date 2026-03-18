import { NextResponse } from "next/server";
import { requireActiveBuyer, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { calculatePrice } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const buyer = await requireActiveBuyer();
    const body = await request.json().catch(() => ({}));
    const orderId = String(body.orderId || "");
    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, buyerId: buyer.id },
      include: { items: true }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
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

    const priceChanges: Array<{
      productId: string;
      productName: string;
      originalPrice: number;
      newPrice: number;
    }> = [];

    for (const item of order.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product || !product.isActive) continue;

      const currentPricing = calculatePrice(product, item.qty);
      if (currentPricing.pricePerUnit !== item.pricePerUnit) {
        priceChanges.push({
          productId: product.id,
          productName: product.name,
          originalPrice: item.pricePerUnit,
          newPrice: currentPricing.pricePerUnit
        });
      }

      const existingItem = cart.items.find((cartItem) => cartItem.productId === product.id);
      if (existingItem) {
        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: {
            qty: existingItem.qty + item.qty,
            pricePerUnit: currentPricing.pricePerUnit
          }
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            qty: item.qty,
            pricePerUnit: currentPricing.pricePerUnit
          }
        });
      }
    }

    return NextResponse.json({
      success: true,
      cartId: cart.id,
      priceChanges
    });
  } catch (error) {
    return handleApiError(error);
  }
}
