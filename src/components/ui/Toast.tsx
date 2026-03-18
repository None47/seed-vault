"use client";

export function Toast({ message }: { message: string }) {
  return <div className="fixed bottom-4 right-4 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg">{message}</div>;
}
