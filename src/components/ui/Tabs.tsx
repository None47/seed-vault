"use client";

import { cn } from "@/lib/utils";

export function Tabs({
  tabs,
  value,
  onChange
}: {
  tabs: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="inline-flex rounded-xl border border-[color:var(--border)] bg-white p-1">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          className={cn("rounded-lg px-4 py-2 text-sm", value === tab.value ? "bg-primary text-white" : "text-[var(--ink-soft)]")}
          onClick={() => onChange(tab.value)}
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
