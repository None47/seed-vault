import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = process.env.DATABASE_URL
    ? await prisma.product.findMany({
        where: { isActive: true },
        select: { id: true, updatedAt: true }
      })
    : [];

  const productUrls = products.map((product) => ({
    url: `https://yourdomain.com/products/${product.id}`,
    lastModified: product.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.8
  }));

  return [
    {
      url: "https://yourdomain.com",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: "https://yourdomain.com/products",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9
    },
    {
      url: "https://yourdomain.com/register",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8
    },
    {
      url: "https://yourdomain.com/login",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5
    },
    ...productUrls
  ];
}
