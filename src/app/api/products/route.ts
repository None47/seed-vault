import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { searchProducts } from "@/lib/search";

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
  lowStockAlert: z.number().nonnegative().default(100),
  images: z.array(z.string().url()).max(5).default([]),
  certifications: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  bulkPricing: z.array(bulkTierSchema).nullable().optional(),
  restockDate: z.string().datetime().nullable().optional()
});

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(
    rateLimits.products,
    request.headers.get("x-forwarded-for") || "products"
  );
  if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });
  const { searchParams } = request.nextUrl;
  const categoryParams = (searchParams.get("category") || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const certificationParams = (searchParams.get("certifications") || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const q = searchParams.get("q") || searchParams.get("search") || "";
  const inStock = searchParams.get("inStock") === "true";
  const featured = searchParams.get("featured") === "true";
  const gstRate = Number(searchParams.get("gstRate") || "0");
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "12");
  const minPrice = Number(searchParams.get("minPrice") || "0");
  const maxPrice = Number(searchParams.get("maxPrice") || "0");
  const minMOQ = Number(searchParams.get("minMOQ") || "0");
  const maxMOQ = Number(searchParams.get("maxMOQ") || "0");
  const sortBy = searchParams.get("sortBy") || "newest";

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      variants: true,
      certificates: true
    }
  });

  const searched = searchProducts(products, q);
  const filtered = searched.filter((product) => {
    if (categoryParams.length && !categoryParams.includes(product.category)) return false;
    if (certificationParams.length && !certificationParams.every((cert) => product.certifications.includes(cert))) {
      return false;
    }
    if (minPrice && product.pricePerUnit < minPrice) return false;
    if (maxPrice && product.pricePerUnit > maxPrice) return false;
    if (gstRate && product.gstRate !== gstRate) return false;
    if (inStock && product.stockQty <= 0) return false;
    if (featured && !product.isFeatured) return false;
    if (minMOQ && product.minOrderQty < minMOQ) return false;
    if (maxMOQ && product.minOrderQty > maxMOQ) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "price_asc":
        return a.pricePerUnit - b.pricePerUnit;
      case "price_desc":
        return b.pricePerUnit - a.pricePerUnit;
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "stock_desc":
        return b.stockQty - a.stockQty;
      case "featured":
        return Number(b.isFeatured) - Number(a.isFeatured);
      case "newest":
      default:
        return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });

  const total = sorted.length;
  const paginated = sorted.slice((page - 1) * limit, page * limit);

  const categoryCounts = new Map<string, number>();
  const gstRates = new Set<number>();
  const certifications = new Set<string>();
  let lowestPrice = Number.POSITIVE_INFINITY;
  let highestPrice = 0;

  products.forEach((product) => {
    categoryCounts.set(product.category, (categoryCounts.get(product.category) || 0) + 1);
    gstRates.add(product.gstRate);
    product.certifications.forEach((cert) => certifications.add(cert));
    lowestPrice = Math.min(lowestPrice, product.pricePerUnit);
    highestPrice = Math.max(highestPrice, product.pricePerUnit);
  });

  const suggestions = searchProducts(products, q)
    .slice(0, 6)
    .map((product) => ({
      id: product.id,
      name: product.name,
      variety: product.variety,
      category: product.category
    }));

  const response = NextResponse.json({
    products: paginated,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    suggestions,
    filters: {
      categories: Array.from(categoryCounts.entries()).map(([name, count]) => ({ name, count })),
      priceRange: {
        min: Number.isFinite(lowestPrice) ? lowestPrice : 0,
        max: highestPrice
      },
      gstRates: Array.from(gstRates).sort((a, b) => a - b),
      certifications: Array.from(certifications).sort()
    }
  });
  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  return response;
}

export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const parsed = productSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid product payload", issues: parsed.error.flatten() }, { status: 400 });
    const body = parsed.data;
    const product = await prisma.product.create({
      data: {
        ...body,
        bulkPricing: body.bulkPricing?.length ? body.bulkPricing : Prisma.JsonNull,
        restockDate: body.restockDate ? new Date(body.restockDate) : null
      }
    });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    logger.error("Products POST API error", error, { route: "/api/products" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create product" }, { status: 500 });
  }
}
