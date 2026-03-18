import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { generateInvoice } from "@/lib/invoice";
import { prisma } from "@/lib/prisma";

export async function GET(_: Request, { params }: { params: { orderId: string } }) {
  const session = await getAuthSession();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const order = await prisma.order.findUnique({ where: { id: params.orderId } });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.user.role !== "ADMIN" && order.buyerId !== session.user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const invoice = await generateInvoice(order.id);
  return new NextResponse(invoice.buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNumber}.pdf"`
    }
  });
}
