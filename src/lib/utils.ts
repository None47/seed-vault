import { prisma } from "@/lib/prisma";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

export function timeAgo(date: Date | string) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export async function generateOrderNumber() {
  const year = new Date().getFullYear();
  const latest = await prisma.order.findFirst({
    where: {
      orderNumber: {
        startsWith: `SV-${year}-`
      }
    },
    orderBy: {
      orderNumber: "desc"
    },
    select: {
      orderNumber: true
    }
  });
  const lastSequence = latest?.orderNumber ? Number(latest.orderNumber.split("-").at(-1)) : 0;
  return `SV-${year}-${String(lastSequence + 1).padStart(4, "0")}`;
}

export async function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const latest = await prisma.order.findFirst({
    where: {
      invoiceNumber: {
        startsWith: `INV-${year}-`
      }
    },
    orderBy: {
      invoiceNumber: "desc"
    },
    select: {
      invoiceNumber: true
    }
  });
  const lastSequence = latest?.invoiceNumber ? Number(latest.invoiceNumber.split("-").at(-1)) : 0;
  return `INV-${year}-${String(lastSequence + 1).padStart(4, "0")}`;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(num: number) {
  if (num < 20) return ONES[num];
  return `${TENS[Math.floor(num / 10)]} ${ONES[num % 10]}`.trim();
}

function threeDigits(num: number) {
  const hundred = Math.floor(num / 100);
  const rest = num % 100;
  return `${hundred ? `${ONES[hundred]} Hundred ` : ""}${rest ? twoDigits(rest) : ""}`.trim();
}

export function amountToWords(amount: number) {
  const rounded = Math.round(amount);
  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const remainder = rounded % 1000;
  const parts = [
    crore ? `${threeDigits(crore)} Crore` : "",
    lakh ? `${threeDigits(lakh)} Lakh` : "",
    thousand ? `${threeDigits(thousand)} Thousand` : "",
    remainder ? threeDigits(remainder) : ""
  ].filter(Boolean);
  return `Rupees ${parts.join(" ").trim() || "Zero"} Only`;
}

export function validateGSTIN(gstin: string) {
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin.toUpperCase());
}

export function validatePAN(pan: string) {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
}

export function validatePhone(phone: string) {
  return /^[6-9]\d{9}$/.test(phone);
}
