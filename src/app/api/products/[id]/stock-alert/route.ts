import { NextResponse } from "next/server";
import { requireActiveBuyer, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  try {
    const buyer = await requireActiveBuyer();
    const alert = await prisma.stockAlert.upsert({
      where: {
        id: `${buyer.id}-${params.id}`
      },
      update: {
        notified: false
      },
      create: {
        id: `${buyer.id}-${params.id}`,
        userId: buyer.id,
        productId: params.id
      }
    });

    return NextResponse.json({ success: true, alert });
  } catch (error) {
    return handleApiError(error);
  }
}
