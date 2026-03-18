import type { BuyerProfile, Order, OrderItem, User } from "@prisma/client";
import {
  sendKycApprovedEmail,
  sendKycRejectedEmail,
  sendOrderConfirmedEmail,
  sendOrderDispatchedEmail,
  sendWelcomeEmail
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { sendWhatsApp, whatsappTemplates } from "@/lib/whatsapp";

export async function notifyUser(userId: string, title: string, message: string) {
  await prisma.notification.create({
    data: { userId, title, message }
  });
}

export async function getAdminUser() {
  return prisma.user.findFirst({
    where: { role: "ADMIN" }
  });
}

export async function notifyAdmin(title: string, message: string) {
  const admin = await getAdminUser();
  if (!admin) return;

  await notifyUser(admin.id, title, message);
}

export async function notifyKycSubmitted(user: User, profile: BuyerProfile) {
  await notifyAdmin("🔔 New KYC Submission", `New KYC submission from ${profile.businessName}`);
  const admin = await getAdminUser();
  if (admin?.phone) {
    await sendWhatsApp(admin.phone, whatsappTemplates.newKYCAlert(profile.businessName));
  }
  await sendWhatsApp(user.phone, whatsappTemplates.kycSubmitted(user.name));
  await sendWelcomeEmail(user.email, user.name);
}

export async function notifyKYCApproved(user: User, profile: BuyerProfile) {
  await notifyUser(user.id, "✅ KYC Approved", "Your account is now active. Start ordering.");
  await sendWhatsApp(
    user.phone,
    whatsappTemplates.kycApproved(profile.businessName || user.name, profile.creditLimit)
  );
  await sendKycApprovedEmail(user.email, user.name, profile.creditLimit);
}

export async function notifyKYCRejected(user: User, reason: string) {
  await notifyUser(user.id, "❌ KYC Rejected", reason);
  await sendWhatsApp(user.phone, whatsappTemplates.kycRejected(user.name, reason));
  await sendKycRejectedEmail(user.email, user.name, reason);
}

function summarizeOrderItems(items: Pick<OrderItem, "productName" | "qty" | "unit">[]) {
  return items
    .slice(0, 3)
    .map((item) => `${item.productName} (${item.qty} ${item.unit})`)
    .join(", ");
}

export async function notifyOrderConfirmed(
  user: User,
  order: Pick<Order, "id" | "orderNumber" | "total">,
  items: Pick<OrderItem, "productName" | "qty" | "unit">[]
) {
  await notifyUser(user.id, "✅ Order Confirmed", `${order.orderNumber} has been confirmed.`);
  await sendWhatsApp(
    user.phone,
    whatsappTemplates.orderConfirmed(user.name, order.orderNumber, order.total, summarizeOrderItems(items))
  );
  await sendOrderConfirmedEmail(user.email, order.orderNumber, order.total);

  const admin = await getAdminUser();
  if (admin?.phone) {
    await sendWhatsApp(admin.phone, whatsappTemplates.newOrderAlert(order.orderNumber, user.name, order.total));
  }
  await notifyAdmin("🔔 New Order", `${order.orderNumber} received for ${formatCurrency(order.total)}.`);
}

export async function notifyOrderDispatched(
  user: User,
  order: Pick<Order, "orderNumber"> & { trackingNumber?: string | null; logisticsPartner?: string | null; expectedDelivery?: Date | null }
) {
  const trackingNumber = order.trackingNumber || "Pending";
  const logisticsPartner = order.logisticsPartner || "Logistics partner";
  const expectedDate = order.expectedDelivery ? formatDate(order.expectedDelivery) : "Soon";

  await notifyUser(user.id, "📦 Order Dispatched", `${order.orderNumber} has been dispatched.`);
  await sendWhatsApp(
    user.phone,
    whatsappTemplates.orderDispatched(user.name, order.orderNumber, trackingNumber, logisticsPartner, expectedDate)
  );
  await sendOrderDispatchedEmail(user.email, order.orderNumber, trackingNumber, logisticsPartner);
}

export async function notifyOrderDelivered(user: User, orderNumber: string) {
  await notifyUser(user.id, "🏠 Order Delivered", `${orderNumber} has been delivered.`);
  await sendWhatsApp(user.phone, whatsappTemplates.orderDelivered(user.name, orderNumber));
}

export async function notifyCreditReplenished(user: User, amount: number, available: number) {
  await notifyUser(user.id, "✅ Payment Received", `Payment of ${formatCurrency(amount)} received.`);
  await sendWhatsApp(user.phone, whatsappTemplates.creditReplenished(user.name, amount, available));
}

export async function notifyLowStock(productName: string, currentStock: number, unit: string) {
  await notifyAdmin("⚠ Low Stock Alert", `${productName} is at ${currentStock} ${unit}.`);
  const admin = await getAdminUser();
  if (admin?.phone) {
    await sendWhatsApp(admin.phone, whatsappTemplates.lowStockAlert(productName, currentStock, unit));
  }
}
