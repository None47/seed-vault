"use client";

import { Input } from "@/components/ui/Input";
import { validateGSTIN } from "@/lib/utils";

export function GSTINInput({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const normalized = value.toUpperCase().slice(0, 15);
  const valid = validateGSTIN(normalized);
  const activeState = normalized.length > 0;

  return (
    <div className="space-y-2">
      <Input
        value={normalized}
        onChange={(event) => onChange(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15))}
        placeholder="22AAAAA0000A1Z5"
        error={error}
        helperText="15-character GST Identification Number"
        success={!error && activeState && valid ? "Valid GSTIN" : undefined}
      />
      <div className="flex items-center justify-between text-xs">
        <span className={activeState ? (valid ? "text-green-600" : "text-red-600") : "text-[var(--ink-muted)]"}>
          {activeState ? (valid ? "✓ Valid GSTIN" : "✕ Invalid format") : "Format: 2 digits + PAN + entity + Z + checksum"}
        </span>
        <span className="text-[var(--ink-muted)]">{normalized.length}/15</span>
      </div>
    </div>
  );
}
