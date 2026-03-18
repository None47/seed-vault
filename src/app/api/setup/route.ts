import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { Role, Status } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { assertValidEmail, assertValidPhone, sanitizeEmail, sanitizeText } from "@/lib/sanitize";

export async function POST(request: Request) {
  try {
    const limited = await enforceRateLimit(rateLimits.setup, request.headers.get("x-forwarded-for") || "setup");
    if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });

    const existingAdmin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (existingAdmin) return NextResponse.json({ error: "Admin account already exists" }, { status: 403 });

    const body = await request.json();
    if (body.setupKey !== process.env.SETUP_KEY) return NextResponse.json({ error: "Invalid setup key" }, { status: 403 });

    const name = sanitizeText(body.name, 100);
    const email = sanitizeEmail(body.email);
    const phone = sanitizeText(body.phone, 10);
    assertValidEmail(email);
    assertValidPhone(phone);

    const passwordHash = await bcrypt.hash(String(body.password || ""), 10);
    const admin = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: Role.ADMIN,
        status: Status.ACTIVE
      }
    });

    logger.info("Admin created during setup", { userId: admin.id, email: admin.email });
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Setup API error", error, { route: "/api/setup" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Setup failed" }, { status: 500 });
  }
}
