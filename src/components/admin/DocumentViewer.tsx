import Image from "next/image";
import { formatDate } from "@/lib/utils";

export function DocumentViewer({
  documents
}: {
  documents: { id?: string; fileName: string; fileUrl: string; docType: string; uploadedAt?: string | Date; status?: string }[];
}) {
  const active = documents[0];
  const isPdf = active?.fileName ? /\.pdf$/i.test(active.fileName) : false;

  return (
    <div className="card p-5">
      <div className="flex flex-wrap gap-2 border-b border-[color:var(--border)] pb-4">
        {documents.map((doc, index) => (
          <span key={doc.id || doc.fileUrl} className={`rounded-full px-3 py-1 text-xs font-semibold ${index === 0 ? "bg-[var(--primary-light)] text-[var(--primary)]" : "bg-[var(--bg-alt)] text-[var(--ink-muted)]"}`}>
            {doc.docType}
          </span>
        ))}
      </div>
      {active ? (
        <>
          <div className="mt-5 overflow-hidden rounded-xl bg-[var(--bg-alt)] p-4">
            {isPdf ? (
              <iframe className="h-96 w-full rounded-lg bg-white" src={active.fileUrl} title={active.fileName} />
            ) : (
              <Image alt={active.fileName} className="mx-auto max-h-96 rounded-xl object-contain" height={768} src={active.fileUrl} unoptimized width={1024} />
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[var(--ink-muted)]">
            <span className="badge-submitted">{active.docType}</span>
            <span>{active.fileName}</span>
            {active.uploadedAt ? <span>{formatDate(active.uploadedAt)}</span> : null}
            <a className="ml-auto font-medium text-[var(--primary)]" href={active.fileUrl} rel="noreferrer" target="_blank">
              Download
            </a>
          </div>
        </>
      ) : (
        <p className="py-12 text-center text-sm text-[var(--ink-muted)]">No documents uploaded yet.</p>
      )}
    </div>
  );
}
