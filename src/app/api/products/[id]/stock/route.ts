import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { notifyLowStock, notifyUser } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { stockQty } = await request.json();
  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const product = await prisma.product.update({ where: { id: params.id }, data: { stockQty } });

  if (existing.stockQty <= 0 && stockQty > 0) {
    const watchers = await prisma.stockAlert.findMany({
      where: { productId: product.id, notified: false },
      include: { user: true }
    });

    await Promise.all(
      watchers.map(async (watcher) => {
        await notifyUser(
          watcher.userId,
          "✅ Back In Stock",
          `${product.name} is back in stock. Order now before it sells out.`
        );
        await prisma.stockAlert.update({
          where: { id: watcher.id },
          data: { notified: true }
        });
      })
    );
  }

  if (stockQty < product.lowStockAlert) {
    await notifyLowStock(product.name, stockQty, product.unit);
  }
  return NextResponse.json(product);
}
