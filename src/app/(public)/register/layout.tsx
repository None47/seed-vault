import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register as Buyer — Apply for KYC Verification",
  description:
    "Apply as a verified buyer. Upload your GST certificate and business documents. KYC approved in 24 hours."
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
