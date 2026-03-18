import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "outline-primary";
  size?: "sm" | "md" | "lg";
};

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium font-sans transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60",
        size === "sm" && "px-3 py-1.5 text-sm",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3 text-base",
        variant === "primary" && "bg-[var(--primary)] text-white shadow-sm hover:-translate-y-px hover:bg-[var(--primary-mid)] hover:shadow-md",
        variant === "ghost" && "border border-[color:var(--border-strong)] bg-transparent text-[var(--ink)] hover:bg-[var(--bg-alt)]",
        variant === "danger" && "bg-red-600 text-white hover:bg-red-700",
        variant === "outline-primary" && "border-2 border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary-light)]",
        className
      )}
      {...props}
    />
  );
}
