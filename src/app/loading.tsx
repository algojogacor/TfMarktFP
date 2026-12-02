export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat halaman"
      className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-8"
    >
      <div className="space-y-3">
        <div className="h-4 w-36 rounded-md bg-[var(--color-border)]" />
        <div className="h-8 w-72 max-w-full rounded-lg bg-[var(--color-border)]" />
        <div className="h-4 w-96 max-w-full rounded-md bg-[var(--color-surface-subtle)]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-44 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
          >
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-[var(--color-surface-subtle)]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-[var(--color-border)]" />
                <div className="h-3 w-1/2 rounded bg-[var(--color-surface-subtle)]" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <div className="h-3 w-full rounded bg-[var(--color-surface-subtle)]" />
              <div className="h-3 w-4/5 rounded bg-[var(--color-surface-subtle)]" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
