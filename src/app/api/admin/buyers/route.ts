import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getAuthSession();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const buyers = await prisma.user.findMany({
    where: { role: "BUYER", ...(status ? { status: status as any } : {}) },
    include: { buyerProfile: true, documents: true }
  });
  return NextResponse.json({ buyers });
}
