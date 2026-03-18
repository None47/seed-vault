import { NextResponse } from "next/server";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp } from "@/lib/whatsapp";
import { sanitizeText } from "@/lib/sanitize";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const message = sanitizeText(body.message || "", 1600);
    const audience = String(body.audience || "all");

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const buyers = await prisma.user.findMany({
      where: {
        role: "BUYER",
        ...(audience === "active" ? { status: "ACTIVE" } : {})
      },
      include: { buyerProfile: true }
    });

    let deliveredCount = 0;
    for (const buyer of buyers) {
      await sendWhatsApp(buyer.phone, message);
      deliveredCount += 1;
      await sleep(1000);
    }

    const broadcast = await prisma.broadcastMessage.create({
      data: {
        senderId: admin.id,
        message,
        recipientCount: buyers.length,
        deliveredCount,
        status: "SENT"
      }
    });

    return NextResponse.json({ success: true, broadcast });
  } catch (error) {
    return handleApiError(error);
  }
}
