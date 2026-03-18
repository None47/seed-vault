import { NextResponse } from "next/server";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const [platform, invoice] = await Promise.all([
      prisma.platformSettings.findFirst(),
      prisma.invoiceSettings.findFirst()
    ]);

    return NextResponse.json({ platform, invoice });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const { platform, invoice } = body;

    const [updatedPlatform, updatedInvoice] = await Promise.all([
      prisma.platformSettings.upsert({
        where: { id: platform?.id || "seedvault-platform-settings" },
        update: {
          ...(platform || {})
        },
        create: {
          id: platform?.id || "seedvault-platform-settings",
          ...(platform || {})
        }
      }),
      prisma.invoiceSettings.upsert({
        where: { id: invoice?.id || "seedvault-invoice-settings" },
        update: {
          ...(invoice || {})
        },
        create: {
          id: invoice?.id || "seedvault-invoice-settings",
          ...(invoice || {})
        }
      })
    ]);

    return NextResponse.json({ platform: updatedPlatform, invoice: updatedInvoice });
  } catch (error) {
    return handleApiError(error);
  }
}
