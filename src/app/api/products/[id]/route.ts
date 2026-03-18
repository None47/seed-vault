import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bulkTierSchema = z.object({
  minQty: z.number().nonnegative(),
  maxQty: z.number().positive(),
  price: z.number().positive()
});

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(20),
  category: z.string().min(2),
  variety: z.string().min(1),
  hsnCode: z.string().min(4),
  gstRate: z.number().nonnegative(),
  mrp: z.number().positive(),
  pricePerUnit: z.number().positive(),
  unit: z.string().min(1),
  minOrderQty: z.number().positive(),
  stockQty: z.number().nonnegative(),
  lowStockAlert: z.number().nonnegative(),
  images: z.array(z.string().url()).max(5),
  certifications: z.array(z.string()),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  bulkPricing: z.array(bulkTierSchema).nullable().optional(),
  restockDate: z.string().datetime().nullable().optional()
});

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid product payload", issues: parsed.error.flatten() }, { status: 400 });
  const body = parsed.data;
  const product = await prisma.product.update({
    where: { id: params.id },
    data: {
      ...body,
      bulkPricing: body.bulkPricing?.length ? body.bulkPricing : Prisma.JsonNull,
      restockDate: body.restockDate ? new Date(body.restockDate) : null
    }
  });
  return NextResponse.json(product);
}
