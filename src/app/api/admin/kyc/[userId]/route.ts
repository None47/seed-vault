import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { notifyKYCApproved, notifyKYCRejected } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: { userId: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await request.json();
  const buyer = await prisma.user.findUnique({
    where: { id: params.userId },
    include: { buyerProfile: true }
  });
  if (!buyer) return NextResponse.json({ error: "Buyer not found" }, { status: 404 });

  if (body.action === "approve") {
    await prisma.user.update({
      where: { id: params.userId },
      data: {
        status: "ACTIVE",
        buyerProfile: {
          update: {
            approvedAt: new Date(),
            creditLimit: body.creditLimit || 0,
            kycNotes: null
          }
        },
        documents: {
          updateMany: {
            where: {},
            data: { status: "APPROVED", reviewedAt: new Date() }
          }
        }
      }
    });
    const updatedBuyer = await prisma.user.findUnique({
      where: { id: params.userId },
      include: { buyerProfile: true }
    });
    if (updatedBuyer?.buyerProfile) {
      await notifyKYCApproved(updatedBuyer, updatedBuyer.buyerProfile);
    }
  } else {
    await prisma.user.update({
      where: { id: params.userId },
      data: {
        status: "REJECTED",
        buyerProfile: {
          update: {
            kycNotes: body.reason || "Documents need correction."
          }
        },
        documents: {
          updateMany: {
            where: {},
            data: { status: "REJECTED", reviewedAt: new Date() }
          }
        }
      }
    });
    await notifyKYCRejected(buyer, body.reason || "Please resubmit your documents.");
  }

  return NextResponse.json({ success: true });
}
