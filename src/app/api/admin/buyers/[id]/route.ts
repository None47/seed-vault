import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const buyer = await prisma.user.findUnique({
    where: { id: params.id },
    include: { buyerProfile: true, documents: true, orders: true, creditTransactions: true }
  });
  return NextResponse.json({ buyer });
}
