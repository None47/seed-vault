"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

const navItems = [
  { href: "#workflow", label: "How it Works" },
  { href: "#catalogue", label: "Products" },
  { href: "#compliance", label: "Compliance" },
  { href: "#pricing", label: "Pricing" }
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[color:var(--border)] bg-[rgba(248,246,241,0.85)] backdrop-blur">
      <div className="container-shell flex h-[60px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white">SV</span>
          <span className="font-display text-2xl">SeedVault</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-[var(--ink-soft)] lg:flex">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button>Apply as Buyer →</Button>
          </Link>
        </div>
        <button className="lg:hidden" onClick={() => setOpen((current) => !current)} type="button">
          ☰
        </button>
      </div>
      {open && (
        <div className="border-t border-[color:var(--border)] bg-white lg:hidden">
          <div className="container-shell flex flex-col gap-4 py-4">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            ))}
            <Link href="/login">Sign In</Link>
            <Link href="/register">Apply as Buyer →</Link>
          </div>
        </div>
      )}
    </header>
  );
}
