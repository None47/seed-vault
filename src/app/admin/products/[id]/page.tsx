import { notFound } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { prisma } from "@/lib/prisma";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } });
  if (!product) notFound();

  // Serialize dates for client component
  const serialized = {
    ...product,
    restockDate: product.restockDate?.toISOString() ?? null,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };

  return (
    <>
      <AppTopbar title={`Edit: ${product.name}`} />
      <ProductEditor product={serialized as any} />
    </>
  );
}
