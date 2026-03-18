"use client";

import { usePathname } from "next/navigation";

export function PublicFloatingWhatsApp({ phone }: { phone: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    return null;
  }

  const sellerPhone = phone.replace(/\D/g, "").replace(/^91/, "");
  const href = `https://wa.me/91${sellerPhone}?text=${encodeURIComponent("Hi, I want to register as a buyer on SeedVault")}`;

  return (
    <a
      aria-label="Chat with SeedVault on WhatsApp"
      className="group fixed bottom-6 right-6 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-2xl text-white shadow-[0_12px_32px_rgba(37,211,102,0.35)] transition-transform hover:-translate-y-1"
      href={href}
      rel="noreferrer"
      target="_blank"
      title="Chat with us on WhatsApp"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20" />
      <span className="relative">💬</span>
      <span className="pointer-events-none absolute right-16 hidden rounded-lg bg-[var(--ink)] px-3 py-2 text-xs text-white group-hover:block">
        Chat with us on WhatsApp
      </span>
    </a>
  );
}
