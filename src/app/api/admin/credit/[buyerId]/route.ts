import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(request: Request, { params }: { params: { buyerId: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { creditLimit } = await request.json();
  const profile = await prisma.buyerProfile.update({
    where: { userId: params.buyerId },
    data: { creditLimit }
  });
  return NextResponse.json(profile);
}
