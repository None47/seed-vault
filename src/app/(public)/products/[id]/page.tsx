export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PublicPageFrame } from "@/components/shared/PageFrame";
import { formatCurrency } from "@/lib/utils";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) {
    return {
      title: "Product not found",
      description: "The requested seed product could not be found."
    };
  }

  return {
    title: `${product.name} ${product.variety} — Buy Bulk`,
    description: `Buy ${product.name} (${product.variety}) in bulk. ${formatCurrency(product.pricePerUnit)}/${product.unit}. MOQ: ${product.minOrderQty} ${product.unit}. ISC certified.`
  };
}

export default async function PublicProductDetail({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) notFound();

  return (
    <PublicPageFrame>
      <section className="section-shell pt-36">
        <div className="container-shell grid gap-10 lg:grid-cols-2">
          <div className="rounded-[28px] bg-white p-6">
            <div className="h-[440px] rounded-2xl bg-[var(--bg-alt)]" style={{ backgroundImage: `url(${product.images[0] || ""})`, backgroundSize: "cover", backgroundPosition: "center" }} />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">{product.category}</p>
            <h1 className="mt-4 font-display text-5xl">{product.name}</h1>
            <p className="mt-2 text-lg text-[var(--ink-muted)]">{product.variety}</p>
            <p className="price mt-8 text-5xl text-primary">{formatCurrency(product.pricePerUnit)}/{product.unit}</p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{formatCurrency(product.pricePerUnit * (1 + product.gstRate / 100))} incl. GST @{product.gstRate}%</p>
            <p className="mt-8 leading-relaxed text-[var(--ink-soft)]">{product.description}</p>
            <div className="mt-8 flex gap-3">
              <Link href="/login" className="rounded-lg bg-primary px-6 py-4 text-white">Sign in to order</Link>
              <Link href="/register" className="rounded-lg border border-[color:var(--border-strong)] px-6 py-4">Apply as buyer</Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageFrame>
  );
}
