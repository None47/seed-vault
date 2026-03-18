import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@/app/globals.css";
import { PWAInstallPrompt } from "@/components/shared/PWAInstallPrompt";
import { PublicFloatingWhatsApp } from "@/components/shared/PublicFloatingWhatsApp";
import { Providers } from "@/components/shared/Providers";

const dmSans = DM_Sans({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-sans"
});

const instrumentSerif = Instrument_Serif({
  style: ["normal", "italic"],
  subsets: ["latin"],
  weight: "400",
  variable: "--font-serif"
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "http://localhost:3000"),
  title: {
    default: "SeedVault — B2B Seed Procurement Platform India",
    template: "%s | SeedVault"
  },
  description:
    "India's trusted B2B seed marketplace. Buy ISC-certified seeds in bulk. KYC-verified buyers only. GST invoice on every order. Serving distributors across 14 states.",
  keywords: [
    "B2B seed marketplace India",
    "bulk seed purchase India",
    "certified seeds wholesale",
    "ISC certified seeds",
    "seed distributor platform",
    "agricultural seeds B2B",
    "seeds GST invoice",
    "buy seeds online bulk",
    "seed supplier India",
    "wheat seeds wholesale",
    "vegetable seeds bulk"
  ],
  authors: [{ name: "SeedVault Technologies" }],
  creator: "SeedVault Technologies",
  publisher: "SeedVault Technologies",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://yourdomain.com",
    siteName: "SeedVault",
    title: "SeedVault — B2B Seed Procurement Platform India",
    description: "Buy ISC-certified seeds in bulk. KYC-verified buyers. GST invoices on every order.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SeedVault B2B Seed Platform"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "SeedVault — B2B Seed Procurement Platform",
    description: "Buy certified seeds in bulk. KYC verified. GST invoices.",
    images: ["/og-image.png"]
  },
  verification: {
    google: "your-google-verification-code"
  },
  alternates: {
    canonical: "https://yourdomain.com"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="/manifest.json" rel="manifest" />
        <meta content="#1A4D2E" name="theme-color" />
        <meta content="yes" name="mobile-web-app-capable" />
        <meta content="yes" name="apple-mobile-web-app-capable" />
        <meta content="default" name="apple-mobile-web-app-status-bar-style" />
        <meta content="SeedVault" name="apple-mobile-web-app-title" />
        <link href="/icon-192.png" rel="apple-touch-icon" />
      </head>
      <body className={`${dmSans.variable} ${instrumentSerif.variable}`}>
        <Providers>
          {children}
          <PWAInstallPrompt />
          <PublicFloatingWhatsApp phone={process.env.SELLER_PHONE || "9876543210"} />
          <Analytics />
          <SpeedInsights />
        </Providers>
      </body>
    </html>
  );
}
