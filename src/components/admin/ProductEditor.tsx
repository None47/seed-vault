"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BulkPricingTable } from "@/components/forms/BulkPricingTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

type BulkTier = { minQty: number; maxQty: number; price: number };

type ProductPayload = {
  id?: string;
  name: string;
  description: string;
  category: string;
  variety: string;
  hsnCode: string;
  gstRate: number;
  mrp: number;
  pricePerUnit: number;
  unit: string;
  minOrderQty: number;
  stockQty: number;
  lowStockAlert: number;
  restockDate: string | null;
  images: string[];
  certifications: string[];
  isActive: boolean;
  isFeatured: boolean;
  bulkPricing: BulkTier[];
};

type ProductEditorSeed = Partial<Omit<ProductPayload, "restockDate" | "bulkPricing">> & {
  restockDate?: string | Date | null;
  bulkPricing?: BulkTier[] | null;
};

const CATEGORY_OPTIONS = ["Cereal", "Pulse", "Oilseed", "Vegetable", "Cash Crop", "Floriculture", "Fodder Crop"];
const UNIT_OPTIONS = ["KG", "Quintal", "Packet", "Bag", "Litre", "Tonne"];
const GST_OPTIONS = [0, 5, 12, 18];
const CERTIFICATION_OPTIONS = ["ISC Certified", "Organic", "Non-GMO", "Hybrid", "OPV"];

function toDateTimeLocal(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function getInitialState(product?: ProductEditorSeed | null): ProductPayload {
  return {
    id: product?.id,
    name: product?.name || "",
    description: product?.description || "",
    category: product?.category || CATEGORY_OPTIONS[0],
    variety: product?.variety || "",
    hsnCode: product?.hsnCode || "",
    gstRate: product?.gstRate || 5,
    mrp: product?.mrp || 0,
    pricePerUnit: product?.pricePerUnit || 0,
    unit: product?.unit || UNIT_OPTIONS[0],
    minOrderQty: product?.minOrderQty || 1,
    stockQty: product?.stockQty || 0,
    lowStockAlert: product?.lowStockAlert || 100,
    restockDate: toDateTimeLocal(product?.restockDate),
    images: product?.images?.length ? product.images : [""],
    certifications: product?.certifications || ["ISC Certified"],
    isActive: product?.isActive ?? true,
    isFeatured: product?.isFeatured ?? false,
    bulkPricing: Array.isArray(product?.bulkPricing) ? (product?.bulkPricing as BulkTier[]) : []
  };
}

export function ProductEditor({ product }: { product?: ProductEditorSeed | null }) {
  const [form, setForm] = useState<ProductPayload>(getInitialState(product));
  const [error, setError] = useState("");
  const [savingState, setSavingState] = useState<"draft" | "publish" | null>(null);
  const router = useRouter();

  const update = <K extends keyof ProductPayload>(key: K, value: ProductPayload[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateImage = (index: number, value: string) => {
    setForm((current) => ({
      ...current,
      images: current.images.map((item, itemIndex) => (itemIndex === index ? value : item))
    }));
  };

  const addImageField = () => {
    setForm((current) => (current.images.length >= 5 ? current : { ...current, images: [...current.images, ""] }));
  };

  const removeImageField = (index: number) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, itemIndex) => itemIndex !== index)
    }));
  };

  const toggleCertification = (label: string) => {
    setForm((current) => ({
      ...current,
      certifications: current.certifications.includes(label)
        ? current.certifications.filter((item) => item !== label)
        : [...current.certifications, label]
    }));
  };

  const submit = async (mode: "draft" | "publish") => {
    try {
      setSavingState(mode);
      setError("");
      const payload = {
        ...form,
        isActive: mode === "publish" ? form.isActive : false,
        images: form.images.filter(Boolean),
        bulkPricing: form.bulkPricing.length ? form.bulkPricing : null,
        restockDate: form.restockDate ? new Date(form.restockDate).toISOString() : null
      };

      const response = await fetch(form.id ? `/api/products/${form.id}` : "/api/products", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to save product");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to save product");
    } finally {
      setSavingState(null);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="card-shell p-6">
        <h2 className="font-display text-3xl">Basic Info</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Input placeholder="Product name" value={form.name} onChange={(event) => update("name", event.target.value)} />
          <Input placeholder="Variety" value={form.variety} onChange={(event) => update("variety", event.target.value)} />
          <Select value={form.category} onChange={(event) => update("category", event.target.value)}>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
          <Input placeholder="HSN code" value={form.hsnCode} onChange={(event) => update("hsnCode", event.target.value)} />
          <textarea className="md:col-span-2" rows={5} placeholder="Detailed product description" value={form.description} onChange={(event) => update("description", event.target.value)} />
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {CERTIFICATION_OPTIONS.map((option) => {
            const selected = form.certifications.includes(option);
            return (
              <button
                key={option}
                className={`rounded-full border px-4 py-2 text-sm ${selected ? "border-primary bg-[var(--primary-light)] text-primary" : "border-[color:var(--border)] bg-white"}`}
                onClick={() => toggleCertification(option)}
                type="button"
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-shell p-6">
        <h2 className="font-display text-3xl">Pricing</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Input placeholder="MRP" type="number" value={form.mrp} onChange={(event) => update("mrp", Number(event.target.value))} />
          <Input placeholder="Selling price" type="number" value={form.pricePerUnit} onChange={(event) => update("pricePerUnit", Number(event.target.value))} />
          <Select value={form.unit} onChange={(event) => update("unit", event.target.value)}>
            {UNIT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
          <Select value={String(form.gstRate)} onChange={(event) => update("gstRate", Number(event.target.value))}>
            {GST_OPTIONS.map((option) => (
              <option key={option} value={option}>
                GST {option}%
              </option>
            ))}
          </Select>
          <Input placeholder="Minimum order quantity" type="number" value={form.minOrderQty} onChange={(event) => update("minOrderQty", Number(event.target.value))} />
        </div>
        <div className="mt-6">
          <BulkPricingTable tiers={form.bulkPricing} onChange={(tiers) => update("bulkPricing", tiers)} />
        </div>
      </div>

      <div className="card-shell p-6">
        <h2 className="font-display text-3xl">Inventory</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Input placeholder="Current stock qty" type="number" value={form.stockQty} onChange={(event) => update("stockQty", Number(event.target.value))} />
          <Input placeholder="Low stock threshold" type="number" value={form.lowStockAlert} onChange={(event) => update("lowStockAlert", Number(event.target.value))} />
          <Input type="datetime-local" value={form.restockDate || ""} onChange={(event) => update("restockDate", event.target.value || null)} />
        </div>
      </div>

      <div className="card-shell p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl">Images</h2>
          <Button onClick={addImageField} type="button" variant="ghost">
            Add image URL
          </Button>
        </div>
        <div className="mt-6 space-y-4">
          {form.images.map((image, index) => (
            <div key={`${index}-${image}`} className="grid gap-3 md:grid-cols-[1fr_auto]">
              <Input placeholder="Cloudinary image URL" value={image} onChange={(event) => updateImage(index, event.target.value)} />
              <Button disabled={form.images.length === 1} onClick={() => removeImageField(index)} type="button" variant="ghost">
                Remove
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="card-shell p-6">
        <h2 className="font-display text-3xl">Settings</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex items-center justify-between rounded-2xl border border-[color:var(--border)] px-5 py-4">
            <span>
              <span className="block font-medium">Active product</span>
              <span className="text-sm text-[var(--ink-muted)]">Visible in catalogue and available for ordering.</span>
            </span>
            <input checked={form.isActive} onChange={(event) => update("isActive", event.target.checked)} type="checkbox" />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-[color:var(--border)] px-5 py-4">
            <span>
              <span className="block font-medium">Featured product</span>
              <span className="text-sm text-[var(--ink-muted)]">Surface this seed on the buyer dashboard and landing pages.</span>
            </span>
            <input checked={form.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} type="checkbox" />
          </label>
        </div>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      <div className="flex flex-wrap justify-end gap-3">
        <Button disabled={savingState !== null} onClick={() => submit("draft")} type="button" variant="ghost">
          {savingState === "draft" ? "Saving..." : "Save Draft"}
        </Button>
        <Button disabled={savingState !== null} onClick={() => submit("publish")} type="button">
          {savingState === "publish" ? "Publishing..." : "Publish"}
        </Button>
      </div>
    </div>
  );
}
