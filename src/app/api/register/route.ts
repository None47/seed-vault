import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyKycSubmitted } from "@/lib/notify";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import {
  assertValidEmail,
  assertValidGSTIN,
  assertValidPAN,
  assertValidPhone,
  assertValidPincode,
  sanitizeEmail,
  sanitizeText
} from "@/lib/sanitize";

export async function POST(request: Request) {
  try {
    const limited = await enforceRateLimit(rateLimits.register, request.headers.get("x-forwarded-for") || "register");
    if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });

    const body = await request.json();
    const email = sanitizeEmail(body.email);
    const phone = sanitizeText(body.phone, 10);
    const gstin = sanitizeText(body.gstin, 15).toUpperCase();
    const pan = sanitizeText(body.pan, 10).toUpperCase();
    const businessName = sanitizeText(body.businessName, 100);
    const name = sanitizeText(body.name, 100);
    const ownerName = sanitizeText(body.ownerName, 100);
    const address = sanitizeText(body.address, 500);
    const city = sanitizeText(body.city, 100);
    const state = sanitizeText(body.state, 100);
    const pincode = sanitizeText(body.pincode, 6);

    assertValidEmail(email);
    assertValidPhone(phone);
    assertValidGSTIN(gstin);
    assertValidPAN(pan);
    assertValidPincode(pincode);

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phone }]
      }
    });

    if (existing) {
      return NextResponse.json({ error: "Account already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        status: "SUBMITTED",
        buyerProfile: {
          create: {
            businessName,
            ownerName,
            gstin,
            pan,
            businessType: sanitizeText(body.businessType, 50),
            address,
            city,
            state,
            pincode
          }
        },
        documents: {
          create: (body.documents || []).map((doc: any) => ({
            docType: sanitizeText(doc.docType, 50),
            fileUrl: sanitizeText(doc.fileUrl, 500),
            fileName: sanitizeText(doc.fileName, 200)
          }))
        },
        addresses: {
          create: {
            label: "Primary",
            fullAddress: address,
            city,
            state,
            pincode,
            isDefault: true
          }
        },
        cart: { create: {} }
      },
      include: {
        buyerProfile: true
      }
    });

    await notifyKycSubmitted(user, user.buyerProfile!);
    logger.info("User registered", { userId: user.id, businessName });
    logger.info("KYC submitted", { userId: user.id, docCount: body.documents?.length || 0 });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Register API error", error, { route: "/api/register" });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Registration failed" }, { status: 500 });
  }
}
