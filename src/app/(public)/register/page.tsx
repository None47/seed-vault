"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { GSTINInput } from "@/components/forms/GSTINInput";
import { PincodeInput } from "@/components/forms/PincodeInput";
import { DocumentUpload } from "@/components/forms/DocumentUpload";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { analytics } from "@/lib/analytics";

const initialData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  businessName: "",
  ownerName: "",
  businessType: "Distributor",
  pincode: "",
  city: "",
  state: "",
  address: "",
  gstin: "",
  pan: ""
};

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(initialData);
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState<Record<string, { docType: string; fileUrl: string; fileName: string } | null>>({
    gstCertificate: null,
    panCard: null,
    tradeLicense: null,
    shopPhoto: null,
    aadhaarCard: null
  });
  const router = useRouter();

  const completion = (step / 6) * 100;
  const passwordStrength = useMemo(() => {
    const score = [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((regex) => regex.test(data.password)).length;
    return ["Weak", "Fair", "Strong", "Very strong"][Math.max(0, score - 1)] || "Weak";
  }, [data.password]);

  const update = (key: string, value: string) => setData((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    analytics.registrationStarted();
  }, []);

  useEffect(() => {
    analytics.registrationStep(step);
  }, [step]);

  const validateStep = () => {
    if (step === 1) return data.name && data.email.includes("@") && /^\d{10}$/.test(data.phone) && data.password.length >= 8 && data.password === data.confirmPassword;
    if (step === 2) return data.businessName && data.ownerName && data.businessType;
    if (step === 3) return /^\d{6}$/.test(data.pincode) && data.city && data.state && data.address;
    if (step === 4) return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/.test(data.gstin) && /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan);
    if (step === 5) return documents.gstCertificate && documents.panCard && documents.tradeLicense;
    return true;
  };

  const submit = async () => {
    const uploadedDocs = Object.values(documents).filter(Boolean);

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        documents: uploadedDocs
      })
    });

    if (res.ok) {
      analytics.registrationCompleted(data.businessType);
      analytics.kycSubmitted();
      await signIn("credentials", {
        identifier: data.phone,
        password: data.password,
        redirect: false
      });
      router.push("/dashboard/kyc");
    } else {
      const payload = await res.json();
      setError(payload.error || "Registration failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-[28px] bg-white p-8 shadow-lg">
        <div className="h-2 rounded-full bg-[var(--bg-alt)]">
          <div className="h-2 rounded-full bg-primary" style={{ width: `${completion}%` }} />
        </div>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-[var(--ink-muted)]">Step {step} of 6</p>
          <p className="text-sm text-primary">Application</p>
        </div>
        <div className="mt-6 space-y-4">
          {step === 1 && (
            <>
              <Input placeholder="Full name" value={data.name} onChange={(event) => update("name", event.target.value)} />
              <Input placeholder="Email" type="email" value={data.email} onChange={(event) => update("email", event.target.value)} />
              <Input placeholder="Phone" value={data.phone} onChange={(event) => update("phone", event.target.value.replace(/\D/g, "").slice(0, 10))} />
              <Input placeholder="Password" type="password" value={data.password} onChange={(event) => update("password", event.target.value)} />
              <p className="text-xs text-[var(--ink-muted)]">Strength: {passwordStrength}</p>
              <Input placeholder="Confirm password" type="password" value={data.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} />
            </>
          )}
          {step === 2 && (
            <>
              <Input placeholder="Business name" value={data.businessName} onChange={(event) => update("businessName", event.target.value)} />
              <Input placeholder="Owner name" value={data.ownerName} onChange={(event) => update("ownerName", event.target.value)} />
              <select value={data.businessType} onChange={(event) => update("businessType", event.target.value)}>
                {["Retailer", "Distributor", "Kirana Store", "Agri Shop", "Other"].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </>
          )}
          {step === 3 && (
            <>
              <PincodeInput value={data.pincode} onChange={(value) => update("pincode", value)} onPincodeResolved={({ city, state }) => setData((current) => ({ ...current, city, state }))} />
              <Input placeholder="City" value={data.city} onChange={(event) => update("city", event.target.value)} />
              <Input placeholder="State" value={data.state} onChange={(event) => update("state", event.target.value)} />
              <textarea rows={4} placeholder="Full address" value={data.address} onChange={(event) => update("address", event.target.value)} />
            </>
          )}
          {step === 4 && (
            <>
              <GSTINInput value={data.gstin} onChange={(value) => update("gstin", value)} />
              <Input placeholder="PAN" value={data.pan} onChange={(event) => update("pan", event.target.value.toUpperCase())} />
              <p className={`text-xs ${/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan) ? "text-success" : "text-danger"}`}>PAN format validation</p>
            </>
          )}
          {step === 5 && (
            <div className="space-y-4">
              <DocumentUpload accept=".pdf,image/*" docType="gstCertificate" file={documents.gstCertificate} label="GSTIN Certificate" onUpload={(payload) => { setDocuments((current) => ({ ...current, gstCertificate: payload })); if (payload) analytics.kycDocumentUploaded("gstCertificate"); }} required />
              <DocumentUpload accept="image/*" docType="panCard" file={documents.panCard} label="PAN Card" onUpload={(payload) => { setDocuments((current) => ({ ...current, panCard: payload })); if (payload) analytics.kycDocumentUploaded("panCard"); }} required />
              <DocumentUpload accept=".pdf,image/*" docType="tradeLicense" file={documents.tradeLicense} label="Trade License / Shop Act" onUpload={(payload) => { setDocuments((current) => ({ ...current, tradeLicense: payload })); if (payload) analytics.kycDocumentUploaded("tradeLicense"); }} required />
              <DocumentUpload accept="image/*" docType="shopPhoto" file={documents.shopPhoto} label="Shop Front Photo" onUpload={(payload) => { setDocuments((current) => ({ ...current, shopPhoto: payload })); if (payload) analytics.kycDocumentUploaded("shopPhoto"); }} />
              <DocumentUpload accept="image/*" docType="aadhaarCard" file={documents.aadhaarCard} label="Aadhaar Card" onUpload={(payload) => { setDocuments((current) => ({ ...current, aadhaarCard: payload })); if (payload) analytics.kycDocumentUploaded("aadhaarCard"); }} />
            </div>
          )}
          {step === 6 && (
            <div className="space-y-5 text-sm">
              <div className="rounded-2xl bg-[var(--bg-alt)] p-4">
                <p className="font-medium">Account Details</p>
                <p className="mt-2">{data.name} · {data.email} · {data.phone}</p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-alt)] p-4">
                <p className="font-medium">Business Information</p>
                <p className="mt-2">{data.businessName} · {data.businessType}</p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-alt)] p-4">
                <p className="font-medium">Location & Tax</p>
                <p className="mt-2">{data.address}, {data.city}, {data.state} {data.pincode}</p>
                <p className="mt-2">GSTIN: {data.gstin} · PAN: {data.pan}</p>
              </div>
            </div>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
        </div>
        <div className="mt-8 flex justify-between">
          <Button disabled={step === 1} onClick={() => setStep((current) => Math.max(1, current - 1))} type="button" variant="ghost">
            ← Back
          </Button>
          {step < 6 ? (
            <Button
              onClick={() => {
                if (!validateStep()) {
                  setError("Please complete this step before proceeding.");
                  return;
                }
                setError("");
                setStep((current) => current + 1);
              }}
              type="button"
            >
              Next →
            </Button>
          ) : (
            <Button onClick={submit} type="button">
              Submit Application
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
