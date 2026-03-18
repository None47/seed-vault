"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";

export function PincodeInput({
  value,
  onChange,
  onPincodeResolved
}: {
  value: string;
  onChange: (value: string) => void;
  onPincodeResolved?: (resolved: { city: string; state: string }) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const resolvePincode = async () => {
    if (value.length !== 6) return;

    try {
      setLoading(true);
      setMessage(null);
      const response = await fetch(`/api/location/pincode/${value}`);
      const data = await response.json();
      if (!response.ok || !data.valid) {
        setMessage({ tone: "error", text: "Invalid pincode" });
        return;
      }

      onPincodeResolved?.({ city: data.city, state: data.state });
      setMessage({ tone: "success", text: `📍 ${data.city}, ${data.state}` });
    } catch {
      setMessage({ tone: "error", text: "Invalid pincode" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative space-y-1.5">
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
        onBlur={resolvePincode}
        placeholder="560001"
        helperText="Enter 6-digit delivery pincode"
      />
      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Spinner />
        </div>
      )}
      {message ? <p className={`text-xs ${message.tone === "success" ? "text-green-600" : "text-red-600"}`}>{message.text}</p> : null}
    </div>
  );
}
