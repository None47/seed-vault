import { NextResponse } from "next/server";
import { resend } from "@/lib/email";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { assertValidEmail, sanitizeEmail, sanitizeText } from "@/lib/sanitize";

export async function POST(request: Request) {
  try {
    const limited = await enforceRateLimit(rateLimits.contact, request.headers.get("x-forwarded-for") || "contact");
    if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });

    const body = await request.json();
    const name = sanitizeText(body.name, 100);
    const email = sanitizeEmail(body.email);
    const phone = sanitizeText(body.phone, 20);
    const subject = sanitizeText(body.subject, 100);
    const message = sanitizeText(body.message, 1000);
    assertValidEmail(email);

    if (resend) {
      await resend.emails.send({
        from: "SeedVault <noreply@seedvault.in>",
        to: process.env.SELLER_EMAIL || "support@seedvault.in",
        subject: `Contact enquiry: ${subject}`,
        html: `<p><strong>${name}</strong> (${email}, ${phone})</p><p>${message}</p>`
      });

      await resend.emails.send({
        from: "SeedVault <noreply@seedvault.in>",
        to: email,
        subject: "We've received your message",
        html: `<p>Hi ${name},</p><p>We've received your message and will get back to you shortly.</p>`
      });
    }

    logger.info("Contact form submitted", { email, subject });
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Contact API error", error, { route: "/api/contact" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to send message" }, { status: 500 });
  }
}
