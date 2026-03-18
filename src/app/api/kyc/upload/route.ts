import crypto from "crypto";
import { NextResponse } from "next/server";
import { cloudinary } from "@/lib/cloudinary";
import { requireAuth, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit, rateLimits } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const limited = await enforceRateLimit(rateLimits.kycUpload, user.id);
    if (!limited.success) return NextResponse.json({ error: limited.error }, { status: 429 });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const docType = String(formData.get("docType") || "document");

    if (!file) {
      return NextResponse.json({ error: "File required" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File exceeds 5MB" }, { status: 400 });
    }
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    let fileUrl = `https://dummy.seedvault.local/${Date.now()}-${crypto.randomUUID()}`;
    const safeFileName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;

    if (process.env.CLOUDINARY_CLOUD_NAME) {
      const uploaded = await new Promise<{ secure_url: string }>((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder: "seedvault/kyc", resource_type: "auto", public_id: safeFileName }, (error, result) => {
            if (error || !result) reject(error);
            else resolve({ secure_url: result.secure_url });
          })
          .end(Buffer.from(bytes));
      });
      fileUrl = uploaded.secure_url;
    }

    await prisma.kYCDocument.create({
      data: {
        userId: user.id,
        docType,
        fileUrl,
        fileName: safeFileName
      }
    });

    logger.info("KYC document uploaded", { userId: user.id, docType });
    return NextResponse.json({ success: true, fileUrl, fileName: safeFileName, docType });
  } catch (error) {
    logger.error("KYC upload API error", error, { route: "/api/kyc/upload" });
    return handleApiError(error);
  }
}
