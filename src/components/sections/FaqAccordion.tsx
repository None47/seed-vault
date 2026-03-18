"use client";

import { useState } from "react";

const faqs = [
  {
    question: "Who can register as a buyer?",
    answer:
      "Any registered business — retailer, distributor, kirana store, or agri shop — with valid GSTIN and trade license can apply."
  },
  {
    question: "How long does KYC verification take?",
    answer: "We review and approve KYC applications within 24 hours on business days."
  },
  {
    question: "Is there a minimum order value?",
    answer: "Each product has a Minimum Order Quantity (MOQ). There is no minimum order value for the platform."
  },
  {
    question: "How does the credit line work?",
    answer:
      "Approved buyers receive a credit limit set by our team. You can place orders against this credit and pay within 30 days."
  },
  {
    question: "Do I get a GST invoice for every order?",
    answer:
      "Yes. A complete GST invoice with HSN codes, CGST/SGST/IGST breakup is auto-generated and downloadable for every paid order."
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "UPI, Credit/Debit Cards, Net Banking (via Razorpay), Credit Line (for approved buyers), and NEFT/RTGS are supported."
  },
  {
    question: "Are the seeds ISC certified?",
    answer:
      "Yes. All seeds listed on SeedVault carry Indian Seed Certification tags with germination rate, purity, and moisture content on file."
  }
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="mx-auto mt-12 max-w-4xl space-y-3">
      {faqs.map((faq, index) => {
        const open = index === openIndex;
        return (
          <button
            key={faq.question}
            className="card w-full p-5 text-left"
            onClick={() => setOpenIndex(open ? -1 : index)}
            type="button"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-base font-semibold">{faq.question}</span>
              <span className="text-xl text-[var(--primary)]">{open ? "−" : "+"}</span>
            </div>
            <div className={`grid transition-all duration-200 ${open ? "mt-3 grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <p className="text-sm leading-7 text-[var(--ink-muted)]">{faq.answer}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
