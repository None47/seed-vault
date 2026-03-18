import twilio from "twilio";
import { formatCurrency } from "@/lib/utils";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM;

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

function normalizeIndianPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const localNumber = digits.startsWith("91") && digits.length > 10 ? digits.slice(-10) : digits.slice(-10);
  return `whatsapp:+91${localNumber}`;
}

export async function sendWhatsApp(phone: string, message: string) {
  if (!client || !fromNumber || !phone || !message.trim()) return;

  try {
    await client.messages.create({
      from: fromNumber,
      to: normalizeIndianPhone(phone),
      body: message
    });
  } catch (error) {
    console.error("WhatsApp send failed:", error);
  }
}

export const whatsappTemplates = {
  kycSubmitted: (name: string) => `Hello ${name} 👋

Your KYC application has been received by *SeedVault*.

📋 Status: Under Review
⏰ Expected: Within 24 hours

We'll notify you here on WhatsApp once approved.

For queries: ${process.env.SELLER_PHONE || ""}`,

  kycApproved: (name: string, creditLimit: number) => `✅ *KYC Approved — SeedVault*

Hello ${name}!

Your account is now *ACTIVE*. You can start ordering seeds.

💳 Credit Limit: ${formatCurrency(creditLimit)}
🌱 Shop now: ${process.env.NEXTAUTH_URL || ""}/dashboard/shop

Welcome to SeedVault! 🎉`,

  kycRejected: (name: string, reason: string) => `❌ *KYC Update — SeedVault*

Hello ${name},

Your application needs attention.

📝 Reason: ${reason}

Please resubmit at:
${process.env.NEXTAUTH_URL || ""}/dashboard/kyc

Questions? Call: ${process.env.SELLER_PHONE || ""}`,

  orderConfirmed: (name: string, orderNumber: string, total: number, items: string) => `✅ *Order Confirmed — SeedVault*

Hello ${name}!

*Order:* ${orderNumber}
*Items:* ${items}
*Total:* ${formatCurrency(total)}

📦 We'll notify you when dispatched.
🧾 Invoice: ${process.env.NEXTAUTH_URL || ""}/dashboard/orders`,

  orderDispatched: (name: string, orderNumber: string, tracking: string, courier: string, expectedDate: string) => `📦 *Order Dispatched — SeedVault*

Hello ${name}!

Your order *${orderNumber}* is on the way!

🚛 Courier: ${courier}
🔢 Tracking: ${tracking}
📅 Expected: ${expectedDate}

Track your order:
${process.env.NEXTAUTH_URL || ""}/dashboard/orders`,

  orderDelivered: (name: string, orderNumber: string) => `🏠 *Order Delivered — SeedVault*

Hello ${name}!

Order *${orderNumber}* has been delivered.

📥 Download your GST Invoice:
${process.env.NEXTAUTH_URL || ""}/dashboard/invoices

Need help? Reply to this message.`,

  paymentReminder: (name: string, amount: number, daysOverdue: number, orderNumber: string) => `⚠️ *Payment Reminder — SeedVault*

Hello ${name},

Payment of *${formatCurrency(amount)}*
for order ${orderNumber} is overdue by ${daysOverdue} days.

Please arrange payment to avoid credit suspension.

Bank: ${process.env.SELLER_BANK_NAME || ""}
Account: ${process.env.SELLER_ACCOUNT_NUMBER || ""}
IFSC: ${process.env.SELLER_IFSC || ""}

Or call: ${process.env.SELLER_PHONE || ""}`,

  lowStockAlert: (productName: string, currentStock: number, unit: string) => `⚠️ *Low Stock Alert — SeedVault Admin*

Product: *${productName}*
Current Stock: ${currentStock} ${unit}

Please restock soon to avoid order failures.`,

  newOrderAlert: (orderNumber: string, buyerName: string, total: number) => `🔔 *New Order — SeedVault*

Order: *${orderNumber}*
Buyer: ${buyerName}
Total: ${formatCurrency(total)}

Review at:
${process.env.NEXTAUTH_URL || ""}/admin/orders`,

  newKYCAlert: (businessName: string) => `🔔 *New KYC Submission — SeedVault*

Business: *${businessName}*

Review at:
${process.env.NEXTAUTH_URL || ""}/admin/kyc`,

  creditReplenished: (name: string, amount: number, newAvailable: number) => `✅ *Payment Received — SeedVault*

Hello ${name},

We've received your payment of
*${formatCurrency(amount)}*.

💳 Credit Available: ${formatCurrency(newAvailable)}

You can now place new orders.
${process.env.NEXTAUTH_URL || ""}/dashboard/shop`
};
