"use client";

import { track } from "@vercel/analytics";

export const analytics = {
  registrationStarted: () => track("registration_started"),
  registrationStep: (step: number) => track("registration_step", { step }),
  registrationCompleted: (businessType: string) => track("registration_completed", { businessType }),
  productViewed: (productId: string, category: string) => track("product_viewed", { productId, category }),
  productAddedToCart: (productId: string, qty: number) => track("product_added_to_cart", { productId, qty }),
  checkoutStarted: (itemCount: number, total: number) => track("checkout_started", { itemCount, total }),
  paymentInitiated: (method: string, amount: number) => track("payment_initiated", { method, amount }),
  orderCompleted: (orderId: string, total: number) => track("order_completed", { orderId, total }),
  kycStarted: () => track("kyc_started"),
  kycDocumentUploaded: (docType: string) => track("kyc_document_uploaded", { docType }),
  kycSubmitted: () => track("kyc_submitted")
};
