"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function RazorpayButton({
  orderId,
  buyer
}: {
  orderId: string;
  buyer: { name?: string | null; email?: string | null; phone?: string | null };
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError("");

      if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Unable to load Razorpay"));
          document.body.appendChild(script);
        });
      }

      const createResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId })
      });
      const created = await createResponse.json();
      if (!createResponse.ok) {
        throw new Error(created.error || "Unable to create payment order");
      }

      const razorpay = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        order_id: created.razorpayOrderId,
        amount: created.amount,
        currency: created.currency,
        prefill: {
          name: buyer.name,
          email: buyer.email,
          contact: buyer.phone
        },
        theme: { color: "#1A4D2E" },
        modal: {
          ondismiss: () => setLoading(false)
        },
        handler: async (response: any) => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            })
          });
          const verified = await verifyResponse.json();
          if (!verifyResponse.ok) {
            throw new Error(verified.error || "Payment verification failed");
          }
          router.push(`/dashboard/orders/${orderId}`);
          router.refresh();
        }
      });

      razorpay.open();
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Payment failed");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button className="rounded-lg bg-primary px-5 py-3 text-sm text-white disabled:cursor-not-allowed disabled:opacity-70" disabled={loading} onClick={handlePayment} type="button">
        {loading ? "Processing..." : "Pay Online"}
      </button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
