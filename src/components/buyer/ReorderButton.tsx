"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ReorderButton({ orderId, compact = false }: { orderId: string; compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const response = await fetch("/api/orders/reorder", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId })
          });

          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.error || "Unable to reorder");
          }

          const changedCount = data.priceChanges?.length || 0;
          window.alert(
            changedCount
              ? `Items added to cart. ${changedCount} product price(s) changed since your original order.`
              : "Items added to cart."
          );
          router.push("/dashboard/cart");
          router.refresh();
        } catch (error) {
          window.alert(error instanceof Error ? error.message : "Unable to reorder");
        } finally {
          setLoading(false);
        }
      }}
      size={compact ? "sm" : "md"}
      type="button"
      variant={compact ? "ghost" : "primary"}
    >
      {loading ? "Adding..." : compact ? "Reorder ↻" : "Reorder Items"}
    </Button>
  );
}
