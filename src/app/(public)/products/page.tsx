export const dynamic = "force-dynamic";

import type { Metadata } from "next";

import { prisma } from "@/lib/prisma";
import { PublicPageFrame } from "@/components/shared/PageFrame";
import { ProductCard } from "@/components/buyer/ProductCard";

export const metadata: Metadata = {
  title: "Seed Catalogue — Buy Certified Seeds in Bulk",
  description:
    "Browse 300+ ISC-certified seed varieties. Cereals, pulses, oilseeds, vegetables and more. Bulk pricing with GST invoices."
};

export default async function PublicProductsPage() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <PublicPageFrame>
      <section className="section-shell pt-36">
        <div className="container-shell">
          <div className="mb-10 rounded-2xl bg-primary p-6 text-white">
            Register as a verified buyer to access wholesale prices and place bulk orders.
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} hrefPrefix="/products" ctaLabel="Sign in to place orders" />
            ))}
          </div>
        </div>
      </section>
    </PublicPageFrame>
  );
}
