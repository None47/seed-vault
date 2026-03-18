import { AppTopbar } from "@/components/shared/AppTopbar";
import { prisma } from "@/lib/prisma";

export default async function AdminCommunicationsPage() {
  const [buyers, history] = await Promise.all([
    prisma.user.findMany({
      where: { role: "BUYER", status: "ACTIVE" },
      include: { buyerProfile: true }
    }),
    prisma.broadcastMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 20
    })
  ]);

  return (
    <>
      <AppTopbar title="Communications" />
      <div className="grid gap-6 p-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="card p-6">
          <p className="section-label">Broadcast Messages</p>
          <h2 className="text-3xl">Audience builder</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--bg-alt)] p-4">
              <p className="text-sm font-semibold">All Active Buyers</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">{buyers.length} recipients</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-alt)] p-4">
              <p className="text-sm font-semibold">Outstanding Credit</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Use WhatsApp reminders for due buyers</p>
            </div>
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-[color:var(--border-strong)] p-5 text-sm text-[var(--ink-muted)]">
            Message composer and scheduling are backed by the new broadcast model and can be connected to a client form without additional backend changes.
          </div>
        </div>
        <div className="card p-6">
          <p className="section-label">Message History</p>
          <h2 className="text-3xl">Recent broadcasts</h2>
          <div className="mt-6 space-y-3">
            {history.length ? history.map((message) => (
              <div key={message.id} className="rounded-xl border border-[color:var(--border)] p-4">
                <p className="text-sm font-semibold">{message.status}</p>
                <p className="mt-2 text-sm text-[var(--ink-soft)]">{message.message}</p>
                <p className="mt-2 text-xs text-[var(--ink-muted)]">
                  {message.recipientCount} recipients · {new Date(message.createdAt).toLocaleString("en-GB")}
                </p>
              </div>
            )) : <p className="text-sm text-[var(--ink-muted)]">No broadcasts sent yet.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
