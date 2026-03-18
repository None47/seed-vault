export default function GlobalLoading() {
  return (
    <div className="container py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-48 rounded-full bg-[var(--bg-alt)]" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card h-40 bg-[var(--bg-alt)]" />
          <div className="card h-40 bg-[var(--bg-alt)]" />
          <div className="card h-40 bg-[var(--bg-alt)]" />
        </div>
        <div className="card h-80 bg-[var(--bg-alt)]" />
      </div>
    </div>
  );
}
