"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function SetupAdminForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    setupKey: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const strength = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((regex) => regex.test(form.password)).length;

  const submit = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Setup failed");
      router.push("/admin");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Setup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card w-full max-w-xl p-8">
      <p className="section-label">First-time setup</p>
      <h1 className="text-5xl">Create your SeedVault admin</h1>
      <div className="mt-8 space-y-4">
        <Input label="Your name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
        <Input inputMode="email" label="Email" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        <Input inputMode="numeric" label="Phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value.replace(/\D/g, "").slice(0, 10) }))} />
        <Input label="Password" type="password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} helperText={`Password strength: ${["Weak", "Fair", "Strong", "Very Strong"][Math.max(strength - 1, 0)] || "Weak"}`} />
        <Input label="Setup key" type="password" value={form.setupKey} onChange={(event) => setForm((current) => ({ ...current, setupKey: event.target.value }))} />
      </div>
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      <Button className="mt-6 w-full justify-center" disabled={loading} onClick={submit} size="lg" type="button">
        {loading ? "Setting up..." : "Create Admin Account"}
      </Button>
    </div>
  );
}
