"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const CONTACT_EMAIL = "support@yourdomain.com";
const CONTACT_PHONE = "+91-XXXXXXXXXX";
const CONTACT_ADDRESS = "Your business address";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "General Enquiry", message: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const submit = async () => {
    setLoading(true);
    setStatus("");
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const result = await response.json();
    setStatus(response.ok ? "Message sent successfully." : result.error || "Unable to send message.");
    setLoading(false);
  };

  return (
    <main className="container section">
      <div className="max-w-2xl">
        <p className="section-label">Contact</p>
        <h1 className="text-5xl">Get in touch</h1>
        <p className="mt-4 text-base text-[var(--ink-muted)]">For buyer support, order issues, or partnership enquiries.</p>
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-6">
          <div className="grid gap-4">
            <Input label="Name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
            <Input label="Email" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
            <Input label="Phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ink-soft)]">Subject</span>
              <select value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}>
                {["General Enquiry", "Buyer Registration", "Order Issue", "KYC Support", "Partnership", "Other"].map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--ink-soft)]">Message</span>
              <textarea rows={6} value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} />
            </label>
            {status ? <p className="text-sm text-[var(--primary)]">{status}</p> : null}
            <Button disabled={loading} onClick={submit} size="lg" type="button">
              {loading ? "Sending..." : "Send Message"}
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          {[
            ["📧", "Email", CONTACT_EMAIL],
            ["📞", "Phone", `${CONTACT_PHONE} · Mon-Sat, 9am-6pm IST`],
            ["📍", "Address", CONTACT_ADDRESS]
          ].map(([icon, title, value]) => (
            <div key={title} className="card p-5">
              <p className="text-2xl">{icon}</p>
              <p className="mt-3 text-sm font-semibold">{title}</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">{value}</p>
            </div>
          ))}
          <div className="card p-5">
            <p className="text-sm font-semibold">Response time</p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">We typically respond within 2 business hours.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
