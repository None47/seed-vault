import { redirect } from "next/navigation";
import { AppTopbar } from "@/components/shared/AppTopbar";
import { CheckoutClient } from "@/components/buyer/CheckoutClient";
import { requireBuyer } from "@/lib/server";

export default async function CheckoutPage() {
  const { buyer } = await requireBuyer();
  if (buyer.status !== "ACTIVE") redirect("/dashboard/kyc");

  const items = buyer.cart?.items || [];
  if (items.length === 0) redirect("/dashboard/cart");

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.pricePerUnit, 0);
  const gst = items.reduce(
    (sum, item) => sum + item.qty * item.pricePerUnit * (item.product.gstRate / 100), 0
  );
  const deliveryCharge = subtotal > 50000 ? 0 : 1200;
  const total = subtotal + gst + deliveryCharge;

  const serializedBuyer = {
    id: buyer.id,
    name: buyer.name,
    email: buyer.email,
    phone: buyer.phone,
    buyerProfile: buyer.buyerProfile
      ? {
          creditLimit: buyer.buyerProfile.creditLimit,
          creditUsed: buyer.buyerProfile.creditUsed,
          state: buyer.buyerProfile.state,
        }
      : null,
  };

  const serializedAddresses = (buyer.addresses || []).map((a) => ({
    id: a.id,
    label: a.label,
    fullAddress: a.fullAddress,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
    isDefault: a.isDefault,
  }));

  const serializedItems = items.map((item) => ({
    id: item.id,
    qty: item.qty,
    pricePerUnit: item.pricePerUnit,
    product: {
      id: item.product.id,
      name: item.product.name,
      variety: item.product.variety,
      hsnCode: item.product.hsnCode,
      unit: item.product.unit,
      gstRate: item.product.gstRate,
    },
  }));

  return (
    <>
      <AppTopbar title="Checkout" />
      <div className="p-6">
        <div className="mx-auto max-w-3xl">
          <CheckoutClient
            addresses={serializedAddresses}
            cartItems={serializedItems}
            buyer={serializedBuyer}
            subtotal={subtotal}
            gst={gst}
            deliveryCharge={deliveryCharge}
            total={total}
            sellerState={process.env.SELLER_STATE || ""}
          />
        </div>
      </div>
    </>
  );
}
