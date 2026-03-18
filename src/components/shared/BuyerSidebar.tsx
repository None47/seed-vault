"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  ["🏠", "Overview", "/dashboard"],
  ["🌱", "Shop Seeds", "/dashboard/shop"],
  ["🛒", "My Cart", "/dashboard/cart"],
  ["📦", "My Orders", "/dashboard/orders"],
  ["🪪", "KYC Status", "/dashboard/kyc"],
  ["🏦", "Credit Account", "/dashboard/credit"],
  ["🤍", "Wishlist", "/dashboard/wishlist"],
  ["🧾", "Invoices", "/dashboard/invoices"],
  ["👤", "Profile", "/dashboard/profile"]
];

export function BuyerSidebar() {
  const pathname = usePathname();
  const { data } = useSession();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-60 flex-col border-r border-[color:var(--border)] bg-white lg:flex">
      <div className="flex items-center gap-3 border-b border-[color:var(--border)] px-5 py-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white">SV</span>
        <span className="font-display text-[18px] text-[var(--ink)]">SeedVault</span>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">Buyer Menu</p>
        <nav className="space-y-1">
          {items.map(([icon, label, href]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                pathname === href ? "border-r-2 border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]" : "text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] hover:text-[var(--ink-soft)]"
              )}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto border-t border-[color:var(--border)] px-5 py-4 text-sm">
        <p className="font-medium text-[var(--ink)]">{data?.user?.businessName || data?.user?.name}</p>
        <p className="mt-1 text-[var(--ink-muted)]">{data?.user?.phone}</p>
        <button className="mt-4 text-[var(--primary)]" onClick={() => signOut({ callbackUrl: "/login" })} type="button">
          Sign Out
        </button>
      </div>
    </aside>
  );
}
