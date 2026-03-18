import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, handleApiError } from "@/lib/apiAuth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const startDate = new Date(request.nextUrl.searchParams.get("startDate") || "1970-01-01");
    const endDate = new Date(request.nextUrl.searchParams.get("endDate") || new Date().toISOString());

    const orders = await prisma.order.findMany({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: startDate, lte: endDate }
      },
      include: {
        items: true,
        buyer: { include: { buyerProfile: true } }
      },
      orderBy: { createdAt: "asc" }
    });

    const monthlyMap = new Map<string, { taxable: number; cgst: number; sgst: number; igst: number; totalTax: number; invoiceCount: number }>();
    const hsnMap = new Map<string, { description: string; uom: string; qty: number; taxable: number; gstRate: number; taxAmount: number }>();
    const buyerMap = new Map<string, { name: string; gstin: string; invoiceCount: number; taxable: number; tax: number; total: number }>();

    for (const order of orders) {
      const month = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(order.createdAt);
      const sameState = (order.deliveryState || "").toLowerCase() === (process.env.SELLER_STATE || "").toLowerCase();
      const monthEntry = monthlyMap.get(month) || {
        taxable: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        invoiceCount: 0
      };

      monthEntry.taxable += order.subtotal;
      monthEntry.invoiceCount += 1;
      if (sameState) {
        monthEntry.cgst += order.gstAmount / 2;
        monthEntry.sgst += order.gstAmount / 2;
      } else {
        monthEntry.igst += order.gstAmount;
      }
      monthEntry.totalTax += order.gstAmount;
      monthlyMap.set(month, monthEntry);

      const buyerKey = order.buyer.buyerProfile?.gstin || order.buyer.email;
      const buyerEntry = buyerMap.get(buyerKey) || {
        name: order.buyer.buyerProfile?.businessName || order.buyer.name,
        gstin: order.buyer.buyerProfile?.gstin || "-",
        invoiceCount: 0,
        taxable: 0,
        tax: 0,
        total: 0
      };
      buyerEntry.invoiceCount += 1;
      buyerEntry.taxable += order.subtotal;
      buyerEntry.tax += order.gstAmount;
      buyerEntry.total += order.total;
      buyerMap.set(buyerKey, buyerEntry);

      for (const item of order.items) {
        const hsnEntry = hsnMap.get(item.hsnCode) || {
          description: item.productName,
          uom: item.unit,
          qty: 0,
          taxable: 0,
          gstRate: item.gstRate,
          taxAmount: 0
        };
        hsnEntry.qty += item.qty;
        hsnEntry.taxable += item.subtotal;
        hsnEntry.taxAmount += item.gstAmount;
        hsnMap.set(item.hsnCode, hsnEntry);
      }
    }

    return NextResponse.json({
      summary: Array.from(monthlyMap.entries()).map(([month, value]) => ({ month, ...value })),
      hsnSummary: Array.from(hsnMap.entries()).map(([hsnCode, value]) => ({ hsnCode, ...value })),
      buyers: Array.from(buyerMap.values())
    });
  } catch (error) {
    return handleApiError(error);
  }
}
