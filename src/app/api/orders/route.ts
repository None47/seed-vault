import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { calculateGST } from "@/lib/gst";
import { notifyAdmin } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { calculatePrice } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/utils";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where = session.user.role === "ADMIN" ? {} : { buyerId: session.user.id };
  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id || session.user.role !== "BUYER" || session.user.status !== "ACTIVE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const buyer = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      buyerProfile: true,
      addresses: true,
      cart: { include: { items: { include: { product: true } } } }
    }
  });
  if (!buyer?.cart || !buyer.buyerProfile) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  const sourceItems = body.items?.length ? body.items : buyer.cart.items;
  const address = buyer.addresses.find((item) => item.id === body.deliveryAddressId) || buyer.addresses.find((item) => item.isDefault) || buyer.addresses[0];
  if (!address) return NextResponse.json({ error: "Delivery address required" }, { status: 400 });

  const items = await Promise.all(
    sourceItems.map(async (item: any) => {
      const product = item.product || (await prisma.product.findUnique({ where: { id: item.productId } }));
      if (!product || product.stockQty < item.qty) throw new Error("Insufficient stock");
      if (item.qty < product.minOrderQty) throw new Error("MOQ not met");
      const price = calculatePrice(product, item.qty);
      return {
        productId: product.id,
        productName: product.name,
        variety: product.variety,
        hsnCode: product.hsnCode,
        qty: item.qty,
        unit: product.unit,
        pricePerUnit: price.pricePerUnit,
        gstRate: product.gstRate
      };
    })
  );

  const gstLines = calculateGST(items, buyer.buyerProfile.state);
  const subtotal = gstLines.reduce((sum, item) => sum + item.taxableValue, 0);
  const gstAmount = gstLines.reduce((sum, item) => sum + item.cgst + item.sgst + item.igst, 0);
  const deliveryCharge = subtotal > 50000 ? 0 : 1200;
  const total = subtotal + gstAmount + deliveryCharge;
  const orderNumber = await generateOrderNumber();

  const order = await prisma.order.create({
    data: {
      orderNumber,
      buyerId: buyer.id,
      paymentMethod: body.paymentMethod || "NEFT",
      paymentStatus: body.paymentMethod === "NEFT" ? "PENDING" : "PENDING",
      subtotal,
      gstAmount,
      deliveryCharge,
      total,
      deliveryAddress: address.fullAddress,
      deliveryCity: address.city,
      deliveryState: address.state,
      deliveryPincode: address.pincode,
      items: {
        create: gstLines.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          variety: item.variety,
          hsnCode: item.hsnCode,
          qty: item.qty,
          unit: item.unit,
          pricePerUnit: item.pricePerUnit,
          gstRate: item.gstRate,
          subtotal: item.taxableValue,
          gstAmount: item.cgst + item.sgst + item.igst,
          total: item.total
        }))
      }
    }
  });

  await Promise.all(
    gstLines.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stockQty: { decrement: item.qty } }
      })
    )
  );

  await prisma.cartItem.deleteMany({ where: { cartId: buyer.cart.id } });
  await notifyAdmin("New order received", `New order ${orderNumber} from ${buyer.buyerProfile.businessName}`);

  return NextResponse.json({ orderId: order.id, orderNumber });
}
