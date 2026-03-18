"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Address = {
  id: string;
  label: string;
  fullAddress: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

type ProfileClientProps = {
  name: string;
  email: string;
  phone: string;
  status: string;
  buyerProfile: {
    businessName: string;
    ownerName: string;
    gstin: string;
    pan: string;
    businessType: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  } | null;
  addresses: Address[];
};

export function ProfileClient({ name, email, phone, status, buyerProfile, addresses: initialAddresses }: ProfileClientProps) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [addingAddr, setAddingAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: "", fullAddress: "", city: "", state: "", pincode: "", isDefault: false });
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const lookupPincode = async (pincode: string) => {
    if (!/^\d{6}$/.test(pincode)) return;
    setPincodeLoading(true);
    try {
      const res = await fetch(`/api/location/pincode/${pincode}`);
      const data = await res.json();
      if (data.valid) setNewAddr((p) => ({ ...p, city: data.city, state: data.state }));
    } finally {
      setPincodeLoading(false);
    }
  };

  const saveAddress = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAddr),
      });
      if (res.ok) {
        const data = await res.json();
        setAddresses((prev) => [...prev, data.address]);
        setAddingAddr(false);
        setNewAddr({ label: "", fullAddress: "", city: "", state: "", pincode: "", isDefault: false });
        setMsg("Address saved!");
        setTimeout(() => setMsg(""), 2000);
      }
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (addressId: string) => {
    await fetch(`/api/profile/address/${addressId}/default`, { method: "PATCH" });
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === addressId })));
  };

  const deleteAddress = async (addressId: string) => {
    await fetch(`/api/profile/address/${addressId}`, { method: "DELETE" });
    setAddresses((prev) => prev.filter((a) => a.id !== addressId));
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account Info */}
        <div className="card p-6">
          <h2 className="font-display text-3xl">Account Details</h2>
          <div className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between rounded-lg bg-[var(--bg-alt)] px-4 py-3">
              <span className="text-[var(--ink-muted)]">Name</span>
              <span className="font-medium">{name}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[var(--bg-alt)] px-4 py-3">
              <span className="text-[var(--ink-muted)]">Email</span>
              <span className="font-medium">{email}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[var(--bg-alt)] px-4 py-3">
              <span className="text-[var(--ink-muted)]">Phone</span>
              <span className="font-medium">{phone}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[var(--bg-alt)] px-4 py-3">
              <span className="text-[var(--ink-muted)]">Status</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                {status}
              </span>
            </div>
          </div>
        </div>

        {/* Business Info */}
        <div className="card p-6">
          <h2 className="font-display text-3xl">Business Details</h2>
          {buyerProfile ? (
            <div className="mt-5 space-y-3 text-sm">
              {[
                ["Business Name", buyerProfile.businessName],
                ["Owner", buyerProfile.ownerName],
                ["Type", buyerProfile.businessType],
                ["GSTIN", buyerProfile.gstin],
                ["PAN", buyerProfile.pan],
                ["City", buyerProfile.city],
                ["State", buyerProfile.state],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between rounded-lg bg-[var(--bg-alt)] px-4 py-3">
                  <span className="text-[var(--ink-muted)]">{label}</span>
                  <span className="font-medium font-mono text-xs">{val}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[var(--ink-muted)]">Profile not set up yet.</p>
          )}
        </div>
      </div>

      {/* Saved Addresses */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl">Delivery Addresses</h2>
          <button
            onClick={() => setAddingAddr(true)}
            className="rounded-lg border border-[color:var(--border-strong)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-alt)]"
          >
            + Add Address
          </button>
        </div>
        {msg && <p className="mt-2 text-sm text-green-600">{msg}</p>}
        <div className="mt-5 space-y-3">
          {addresses.map((addr) => (
            <div key={addr.id} className={`flex items-start justify-between rounded-xl border p-4 ${addr.isDefault ? "border-[var(--primary)] bg-[var(--primary-light)]" : "border-[color:var(--border)]"}`}>
              <div className="text-sm">
                <p className="font-semibold">{addr.label} {addr.isDefault && <span className="ml-1 rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] text-white">Default</span>}</p>
                <p className="mt-1 text-[var(--ink-muted)]">{addr.fullAddress}</p>
                <p className="text-[var(--ink-muted)]">{addr.city}, {addr.state} — {addr.pincode}</p>
              </div>
              <div className="flex flex-col gap-1.5 text-xs text-right">
                {!addr.isDefault && (
                  <button onClick={() => setDefault(addr.id)} className="text-[var(--primary)] hover:underline">Set Default</button>
                )}
                <button onClick={() => deleteAddress(addr.id)} className="text-red-500 hover:underline">Remove</button>
              </div>
            </div>
          ))}
          {addresses.length === 0 && !addingAddr && (
            <p className="text-sm text-[var(--ink-muted)]">No saved addresses yet. Add one for faster checkout.</p>
          )}
        </div>

        {/* Add Address Form */}
        {addingAddr && (
          <div className="mt-4 rounded-xl border border-[color:var(--border)] p-5 space-y-3">
            <h3 className="font-semibold text-sm">New Delivery Address</h3>
            <input
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="Label (e.g. Warehouse, Store)"
              value={newAddr.label}
              onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
            />
            <input
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="6-digit pincode"
              maxLength={6}
              value={newAddr.pincode}
              onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value }))}
              onBlur={(e) => lookupPincode(e.target.value)}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                placeholder={pincodeLoading ? "Auto-filling..." : "City"}
                value={newAddr.city}
                onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))}
              />
              <input
                className="rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <textarea
              className="w-full rounded-lg border border-[color:var(--border-strong)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              rows={2}
              placeholder="Full address (Street, Area, Landmark)"
              value={newAddr.fullAddress}
              onChange={(e) => setNewAddr((p) => ({ ...p, fullAddress: e.target.value }))}
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={newAddr.isDefault} onChange={(e) => setNewAddr((p) => ({ ...p, isDefault: e.target.checked }))} />
              Set as default address
            </label>
            <div className="flex gap-3">
              <button
                onClick={saveAddress}
                disabled={saving}
                className="rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-mid)] disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Address"}
              </button>
              <button onClick={() => setAddingAddr(false)} className="rounded-lg border border-[color:var(--border-strong)] px-5 py-2.5 text-sm">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
