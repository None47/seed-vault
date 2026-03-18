"use client";

import { useState } from "react";

export function WishlistButton({ productId }: { productId: string }) {
  const [saving, setSaving] = useState(false);

  return (
    <button
      aria-label="Save to wishlist"
      className="rounded-full border border-white/70 bg-white/85 px-2.5 py-1 text-sm shadow-sm"
      disabled={saving}
      onClick={async () => {
        setSaving(true);
        try {
          const response = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId })
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.error || "Unable to save product");
          }
          window.alert("Wishlist updated.");
        } catch (error) {
          window.alert(error instanceof Error ? error.message : "Unable to update wishlist");
        } finally {
          setSaving(false);
        }
      }}
      type="button"
    >
      {saving ? "…" : "♡"}
    </button>
  );
}
