"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export function DocumentUpload({
  label,
  required,
  docType,
  onUpload,
  accept,
  file
}: {
  label: string;
  required?: boolean;
  docType: string;
  onUpload: (payload: { docType: string; fileUrl: string; fileName: string } | null) => void;
  accept?: string;
  file?: { fileUrl: string; fileName: string } | null;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "uploading" | "success" | "error">(file ? "success" : "idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const uploadFile = async (selectedFile: File | null) => {
    if (!selectedFile) return;

    setState("uploading");
    setError("");
    setProgress(15);

    try {
      const body = new FormData();
      body.append("file", selectedFile);
      body.append("docType", docType);

      const timer = setInterval(() => {
        setProgress((current) => Math.min(current + 12, 90));
      }, 180);

      const response = await fetch("/api/kyc/upload", { method: "POST", body });
      clearInterval(timer);

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Upload failed");
      }

      setProgress(100);
      setState("success");
      onUpload(result);
    } catch (uploadError) {
      setState("error");
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    }
  };

  const isImage = file?.fileName ? /\.(jpg|jpeg|png|webp)$/i.test(file.fileName) : false;
  const isPdf = file?.fileName ? /\.pdf$/i.test(file.fileName) : false;

  return (
    <div
      className={`rounded-2xl border border-dashed p-4 transition-all ${state === "error" ? "border-red-300 bg-red-50" : "border-[color:var(--border-strong)] bg-white hover:border-[var(--primary)]"}`}
      onClick={() => state !== "uploading" && ref.current?.click()}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void uploadFile(event.dataTransfer.files?.[0] || null);
      }}
      role="button"
      tabIndex={0}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-[var(--ink)]">
            {label}
            {required ? <span className="ml-1 text-red-600">*</span> : null}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Drag & drop or click to upload. {accept || "PDF / image"}.</p>
        </div>
        <span className="rounded-full bg-[var(--bg-alt)] px-3 py-1 text-xs font-medium text-[var(--ink-soft)]">{docType}</span>
      </div>

      <input className="hidden" ref={ref} type="file" accept={accept} onChange={(event) => void uploadFile(event.target.files?.[0] || null)} />

      {state === "uploading" ? (
        <div className="mt-4 space-y-2">
          <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-alt)]">
            <div className="h-full rounded-full bg-[var(--primary)] transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-[var(--ink-muted)]">Uploading... {progress}%</p>
        </div>
      ) : null}

      {state === "success" && file ? (
        <div className="mt-4 flex items-center gap-4 rounded-xl bg-[var(--bg-alt)] p-3">
          {isImage ? (
            <Image alt={file.fileName} className="h-20 w-20 rounded-lg object-cover" height={80} src={file.fileUrl} unoptimized width={80} />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-white text-3xl">{isPdf ? "📄" : "📎"}</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--ink)]">{file.fileName}</p>
            <p className="mt-1 text-xs text-green-600">✓ Uploaded successfully</p>
            <button
              className="mt-2 text-xs font-medium text-[var(--primary)]"
              onClick={(event) => {
                event.stopPropagation();
                onUpload(null);
                setState("idle");
              }}
              type="button"
            >
              Remove
            </button>
          </div>
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-4 rounded-xl bg-red-50 p-3">
          <p className="text-sm text-red-600">{error}</p>
          <button className="mt-2 text-xs font-medium text-red-700" onClick={() => ref.current?.click()} type="button">
            Retry upload
          </button>
        </div>
      ) : null}
    </div>
  );
}
