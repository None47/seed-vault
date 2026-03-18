import DOMPurify from "isomorphic-dompurify";
import { validateGSTIN, validatePAN, validatePhone } from "@/lib/utils";

export function sanitizeText(input: string, maxLength: number) {
  return DOMPurify.sanitize(input || "", { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim().slice(0, maxLength);
}

export function sanitizeEmail(email: string) {
  return sanitizeText(email, 150).toLowerCase();
}

export function assertValidEmail(email: string) {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!valid) throw new Error("Invalid email format");
}

export function assertValidPhone(phone: string) {
  if (!validatePhone(phone)) throw new Error("Invalid phone number");
}

export function assertValidGSTIN(gstin: string) {
  if (!validateGSTIN(gstin) || gstin.length !== 15) throw new Error("Invalid GSTIN");
}

export function assertValidPAN(pan: string) {
  if (!validatePAN(pan) || pan.length !== 10) throw new Error("Invalid PAN");
}

export function assertValidPincode(pincode: string) {
  if (!/^\d{6}$/.test(pincode)) throw new Error("Invalid pincode");
}
