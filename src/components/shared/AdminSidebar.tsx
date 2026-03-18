"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const items = [
  ["📊", "Dashboard", "/admin"],
  ["🪪", "KYC Approvals", "/admin/kyc"],
  ["👥", "Buyers", "/admin/buyers"],
  ["📦", "Orders", "/admin/orders"],
  ["🌱", "Products", "/admin/products"],
  ["📦", "Inventory", "/admin/inventory"],
  ["🏦", "Credit", "/admin/credit"],
  ["🧾", "Invoices", "/admin/invoices"],
  ["📈", "Reports", "/admin/reports"],
  ["📣", "Communications", "/admin/communications"],
  ["⚙️", "Settings", "/admin/settings"]
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { data } = useSession();
  const [pendingKyc, setPendingKyc] = useState(0);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/admin/buyers?status=SUBMITTED");
      const data = await response.json();
      setPendingKyc(data.buyers?.length || 0);
    };

    void load();
  }, []);

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-60 flex-col border-r border-white/10 bg-[var(--ink)]">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white">SV</span>
        <span className="font-display text-[18px] text-white">SeedVault</span>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.1em] text-white/30">Main Menu</p>
        <nav className="space-y-1">
          {items.map(([icon, label, href]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                pathname === href ? "bg-[var(--primary)] text-white" : "text-white/60 hover:bg-white/8 hover:text-white/90"
              )}
            >
              <span>{icon}</span>
              <span>{label}</span>
              {href === "/admin/kyc" && pendingKyc > 0 ? <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">{pendingKyc}</span> : null}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto flex items-center gap-3 border-t border-white/10 px-5 py-4 text-sm">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] font-medium text-white">{data?.user?.name?.slice(0, 1) || "A"}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-white">{data?.user?.name}</p>
          <p className="text-xs text-white/60">Administrator</p>
        </div>
        <button className="text-white/70 hover:text-white" onClick={() => signOut({ callbackUrl: "/login" })} type="button">
          Sign out
        </button>
      </div>
    </aside>
  );
}
