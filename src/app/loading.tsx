export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat halaman"
      className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-8"
    >
      <div className="space-y-2.5 border-b border-[var(--color-border)] pb-5">
        <div className="h-3 w-32 rounded-[4px] bg-[var(--color-border)]" />
        <div className="h-9 w-80 max-w-full rounded-md bg-[var(--color-border)]" />
        <div className="h-4 w-96 max-w-full rounded-md bg-[var(--color-surface-subtle)]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)]"
          >
            <div className="h-1 w-full bg-[var(--color-border)]" />
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-lg bg-[var(--color-surface-subtle)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 rounded bg-[var(--color-border)]" />
                  <div className="h-3 w-1/2 rounded bg-[var(--color-surface-subtle)]" />
                </div>
              </div>
              <div className="h-12 w-full rounded-md bg-[var(--color-surface-subtle)]" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
