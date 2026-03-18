import { NextResponse } from "next/server";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { sendWhatsApp } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json().catch(() => ({}));
    const phone = String(body.phone || admin.phone || "").replace(/\D/g, "").slice(-10);
    const message = String(body.message || "SeedVault WhatsApp integration test");

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    await sendWhatsApp(phone, message);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
