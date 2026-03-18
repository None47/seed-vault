import { Resend } from "resend";

export const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function wrapEmail(title: string, body: string) {
  return `
    <div style="font-family:DM Sans,Arial,sans-serif;background:#F8F6F1;padding:32px;color:#1A1714">
      <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid rgba(0,0,0,0.08);border-radius:20px;overflow:hidden">
        <div style="padding:24px 28px;background:#1A4D2E;color:#fff">
          <div style="font-size:14px;letter-spacing:0.2em;text-transform:uppercase">SeedVault</div>
          <h1 style="margin:12px 0 0;font-size:28px;font-family:Georgia,serif">${title}</h1>
        </div>
        <div style="padding:28px">${body}</div>
        <div style="padding:20px 28px;background:#FFF8E7;color:#3D3830;font-size:14px">
          SeedVault support: ${process.env.SELLER_EMAIL || "support@seedvault.in"} · ${process.env.SELLER_PHONE || ""}
        </div>
      </div>
    </div>
  `;
}

export async function sendWelcomeEmail(to: string, name: string) {
  if (!resend) return;
  await resend.emails.send({
    from: "SeedVault <noreply@seedvault.in>",
    to,
    subject: "Welcome to SeedVault — Application Received",
    html: wrapEmail(
      "Application Received",
      `<p>Hi ${name},</p><p>Your SeedVault buyer application has been received. Our KYC review team will verify your business documents within 24 hours.</p><p>Once approved, you can place bulk orders, access GST invoices, and use credit facilities where applicable.</p>`
    )
  });
}

export async function sendKycApprovedEmail(to: string, name: string, creditLimit: number) {
  if (!resend) return;
  await resend.emails.send({
    from: "SeedVault <noreply@seedvault.in>",
    to,
    subject: "✅ KYC Approved — Start Ordering Now",
    html: wrapEmail(
      "KYC Approved",
      `<p>Hi ${name},</p><p>Your buyer account is now active on SeedVault.</p><p>Approved credit limit: ₹${new Intl.NumberFormat("en-IN").format(creditLimit)}</p><p>You can sign in and start ordering immediately.</p>`
    )
  });
}

export async function sendKycRejectedEmail(to: string, name: string, reason: string) {
  if (!resend) return;
  await resend.emails.send({
    from: "SeedVault <noreply@seedvault.in>",
    to,
    subject: "KYC Review Update — Action Required",
    html: wrapEmail(
      "KYC Needs Attention",
      `<p>Hi ${name},</p><p>Your recent KYC submission needs correction.</p><p><strong>Reason:</strong> ${reason}</p><p>Please sign in and resubmit the required documents.</p>`
    )
  });
}

export async function sendOrderConfirmedEmail(to: string, orderNumber: string, total: number) {
  if (!resend) return;
  await resend.emails.send({
    from: "SeedVault <noreply@seedvault.in>",
    to,
    subject: `Order Confirmed — ${orderNumber}`,
    html: wrapEmail(
      "Order Confirmed",
      `<p>Your order <strong>${orderNumber}</strong> has been confirmed.</p><p>Total amount: ₹${new Intl.NumberFormat("en-IN").format(total)}</p><p>Your GST invoice is being prepared and will be available from your dashboard.</p>`
    )
  });
}

export async function sendOrderDispatchedEmail(to: string, orderNumber: string, trackingNumber: string, logisticsPartner: string) {
  if (!resend) return;
  await resend.emails.send({
    from: "SeedVault <noreply@seedvault.in>",
    to,
    subject: `📦 Your Order is on the Way — ${orderNumber}`,
    html: wrapEmail(
      "Order Dispatched",
      `<p>Your order <strong>${orderNumber}</strong> has been dispatched.</p><p>Tracking number: ${trackingNumber}</p><p>Logistics partner: ${logisticsPartner}</p>`
    )
  });
}
