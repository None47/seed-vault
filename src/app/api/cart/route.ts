import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculatePrice } from "@/lib/pricing";
import { z } from "zod";

const addCartSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().positive()
});

const updateCartSchema = z.object({
  cartItemId: z.string().min(1),
  qty: z.number().positive()
});

const removeCartSchema = z.object({
  cartItemId: z.string().min(1)
});

async function getBuyer() {
  const session = await getAuthSession();
  if (!session?.user?.id || session.user.role !== "BUYER") return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    include: { cart: { include: { items: { include: { product: true } } } } }
  });
}

export async function GET() {
  const buyer = await getBuyer();
  if (!buyer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ cart: buyer.cart });
}

export async function POST(request: Request) {
  const buyer = await getBuyer();
  if (!buyer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = addCartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { productId, qty } = parsed.data;
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  if (qty < product.minOrderQty) return NextResponse.json({ error: "MOQ not met" }, { status: 400 });
  if (qty > product.stockQty) return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });

  const price = calculatePrice(product, qty);
  const cart = buyer.cart || (await prisma.cart.create({ data: { buyerId: buyer.id } }));
  const existing = await prisma.cartItem.findFirst({ where: { cartId: cart.id, productId } });

  const item = existing
    ? await prisma.cartItem.update({ where: { id: existing.id }, data: { qty, pricePerUnit: price.pricePerUnit } })
    : await prisma.cartItem.create({ data: { cartId: cart.id, productId, qty, pricePerUnit: price.pricePerUnit } });

  return NextResponse.json(item);
}

export async function PUT(request: Request) {
  const buyer = await getBuyer();
  if (!buyer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = updateCartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { cartItemId, qty } = parsed.data;
  const cartItem = await prisma.cartItem.findUnique({ where: { id: cartItemId }, include: { product: true, cart: true } });
  if (!cartItem || cartItem.cart.buyerId !== buyer.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (qty < cartItem.product.minOrderQty) return NextResponse.json({ error: "MOQ not met" }, { status: 400 });
  if (qty > cartItem.product.stockQty) return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
  const price = calculatePrice(cartItem.product, qty);
  const item = await prisma.cartItem.update({ where: { id: cartItemId }, data: { qty, pricePerUnit: price.pricePerUnit } });
  return NextResponse.json(item);
}

export async function DELETE(request: Request) {
  const buyer = await getBuyer();
  if (!buyer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = removeCartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { cartItemId } = parsed.data;
  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { cart: true }
  });
  if (!item || item.cart.buyerId !== buyer.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.cartItem.delete({ where: { id: cartItemId } });
  return NextResponse.json({ success: true });
}
