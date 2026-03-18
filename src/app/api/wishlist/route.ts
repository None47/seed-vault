import { NextResponse } from "next/server";
import { requireActiveBuyer, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const buyer = await requireActiveBuyer();
    const wishlist = await prisma.wishlist.findUnique({
      where: { buyerId: buyer.id }
    });

    return NextResponse.json({ wishlist });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const buyer = await requireActiveBuyer();
    const body = await request.json().catch(() => ({}));
    const productId = String(body.productId || "");
    if (!productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    const wishlist = await prisma.wishlist.findUnique({
      where: { buyerId: buyer.id }
    });

    const current = wishlist?.productIds || [];
    const productIds = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId];

    const updated = await prisma.wishlist.upsert({
      where: { buyerId: buyer.id },
      update: { productIds },
      create: { buyerId: buyer.id, productIds }
    });

    return NextResponse.json({ wishlist: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
