import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
};

export function Input({ className, label, helperText, error, success, ...props }: InputProps) {
  return (
    <label className="block">
      {label ? <span className="mb-1.5 block text-sm font-medium text-[var(--ink-soft)]">{label}</span> : null}
      <input
        className={cn(
          "w-full rounded-lg border border-[color:var(--border-strong)] bg-white px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)]",
          error && "border-red-400 focus:ring-red-400",
          success && !error && "border-green-500 focus:ring-green-500",
          className
        )}
        {...props}
      />
      {error ? <span className="mt-1.5 block text-xs text-red-600">{error}</span> : null}
      {!error && success ? <span className="mt-1.5 block text-xs text-green-600">{success}</span> : null}
      {!error && !success && helperText ? <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">{helperText}</span> : null}
    </label>
  );
}
