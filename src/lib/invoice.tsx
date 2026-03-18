import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { v2 as cloudinary } from "cloudinary";
import { formatDate, formatCurrency, amountToWords, generateInvoiceNumber } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 10, color: "#1A1714" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginBottom: 14 },
  box: { border: "1 solid #DAD5CC", borderRadius: 8, padding: 10, flex: 1 },
  title: { fontSize: 20, fontWeight: 700 },
  heading: { fontSize: 11, fontWeight: 700, marginBottom: 6 },
  tableHeader: { flexDirection: "row", backgroundColor: "#EDEAE3", padding: 6, borderRadius: 6, marginBottom: 4 },
  tableRow: { flexDirection: "row", borderBottom: "1 solid #EEE7DB", paddingVertical: 6 },
  small: { fontSize: 9, color: "#555" }
});

function InvoiceDocument({ order, buyer }: { order: any; buyer: any }) {
  const sameState = order.deliveryState?.trim().toLowerCase() === (process.env.SELLER_STATE || "").trim().toLowerCase();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.row}>
          <View style={styles.box}>
            <Text style={styles.heading}>{process.env.SELLER_NAME || "SeedVault"}</Text>
            <Text>{process.env.SELLER_ADDRESS}</Text>
            <Text>GSTIN: {process.env.SELLER_GSTIN}</Text>
            <Text>{process.env.SELLER_PHONE}</Text>
            <Text>{process.env.SELLER_EMAIL}</Text>
          </View>
          <View style={styles.box}>
            <Text style={styles.title}>TAX INVOICE</Text>
            <Text>Invoice #: {order.invoiceNumber}</Text>
            <Text>Date: {formatDate(order.createdAt)}</Text>
            <Text>Due Date: {formatDate(order.expectedDelivery || order.createdAt)}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.box}>
            <Text style={styles.heading}>Bill To</Text>
            <Text>{buyer?.buyerProfile?.businessName}</Text>
            <Text>GSTIN: {buyer?.buyerProfile?.gstin}</Text>
            <Text>{buyer?.buyerProfile?.address}</Text>
            <Text>
              {buyer?.buyerProfile?.city}, {buyer?.buyerProfile?.state} {buyer?.buyerProfile?.pincode}
            </Text>
          </View>
          <View style={styles.box}>
            <Text style={styles.heading}>Ship To</Text>
            <Text>{order.deliveryAddress}</Text>
            <Text>
              {order.deliveryCity}, {order.deliveryState} {order.deliveryPincode}
            </Text>
          </View>
        </View>

        <View style={styles.tableHeader}>
          {["Sr", "Description", "Variety", "HSN", "Qty", "Unit", "Rate", "Taxable", "GST%", "GST Amt", "Total"].map((head) => (
            <Text key={head} style={{ flex: head === "Description" ? 2 : 1 }}>
              {head}
            </Text>
          ))}
        </View>

        {order.items.map((item: any, index: number) => (
          <View style={styles.tableRow} key={item.id}>
            <Text style={{ flex: 1 }}>{index + 1}</Text>
            <Text style={{ flex: 2 }}>{item.productName}</Text>
            <Text style={{ flex: 1 }}>{item.variety}</Text>
            <Text style={{ flex: 1 }}>{item.hsnCode}</Text>
            <Text style={{ flex: 1 }}>{item.qty}</Text>
            <Text style={{ flex: 1 }}>{item.unit}</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.pricePerUnit)}</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.subtotal)}</Text>
            <Text style={{ flex: 1 }}>{item.gstRate}%</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.gstAmount)}</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.total)}</Text>
          </View>
        ))}

        <View style={styles.row}>
          <View style={styles.box}>
            <Text style={styles.heading}>GST Summary</Text>
            <Text>{sameState ? `CGST + SGST` : "IGST"} applicable</Text>
            <Text>Total GST: {formatCurrency(order.gstAmount)}</Text>
            <Text>Amount in words: {amountToWords(order.total)}</Text>
          </View>
          <View style={styles.box}>
            <Text>Taxable Amount: {formatCurrency(order.subtotal)}</Text>
            <Text>Total GST: {formatCurrency(order.gstAmount)}</Text>
            <Text>Delivery: {formatCurrency(order.deliveryCharge)}</Text>
            <Text>Discount: -{formatCurrency(order.discount)}</Text>
            <Text style={styles.heading}>Grand Total: {formatCurrency(order.total)}</Text>
          </View>
        </View>

        <View style={styles.box}>
          <Text style={styles.heading}>Bank Details</Text>
          <Text>Bank Name: {process.env.SELLER_BANK_NAME}</Text>
          <Text>Account #: {process.env.SELLER_ACCOUNT_NUMBER}</Text>
          <Text>IFSC: {process.env.SELLER_IFSC}</Text>
          <Text>Payment due within 30 days of invoice date.</Text>
        </View>

        <Text style={{ marginTop: 12, ...styles.small }}>
          Computer generated invoice — no signature required. Subject to seller jurisdiction.
        </Text>
      </Page>
    </Document>
  );
}

export async function generateInvoice(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      buyer: { include: { buyerProfile: true } }
    }
  });

  if (!order) {
    throw new Error("Order not found");
  }

  const invoiceNumber = order.invoiceNumber || (await generateInvoiceNumber());
  if (!order.invoiceNumber) {
    await prisma.order.update({ where: { id: order.id }, data: { invoiceNumber } });
  }

  const instance = pdf(<InvoiceDocument order={{ ...order, invoiceNumber }} buyer={order.buyer} />);
  const blob = await instance.toBlob();
  const buffer = Buffer.from(await blob.arrayBuffer());

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return { buffer, invoiceUrl: order.invoiceUrl || null, invoiceNumber };
  }

  const uploaded = await new Promise<{ secure_url: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ resource_type: "raw", folder: "seedvault/invoices", public_id: invoiceNumber, format: "pdf" }, (error, result) => {
        if (error || !result) reject(error);
        else resolve({ secure_url: result.secure_url });
      })
      .end(buffer);
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      invoiceNumber,
      invoiceUrl: uploaded.secure_url
    }
  });

  return { buffer, invoiceUrl: uploaded.secure_url, invoiceNumber };
}
