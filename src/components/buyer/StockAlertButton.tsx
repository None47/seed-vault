"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function StockAlertButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);

  return (
    <Button
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          const response = await fetch(`/api/products/${productId}/stock-alert`, { method: "POST" });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Unable to subscribe");
          window.alert("We will notify you when this product is back in stock.");
        } catch (error) {
          window.alert(error instanceof Error ? error.message : "Unable to subscribe");
        } finally {
          setLoading(false);
        }
      }}
      type="button"
      variant="ghost"
    >
      {loading ? "Submitting..." : "Notify me when available"}
    </Button>
  );
}
