"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { Card, ErrorState } from "@/components/ui/primitives";

export function AdminLoginForm() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Login Admin gagal.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--color-ink)]">
            Masuk Panel Admin
          </h1>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Verifikasi PIN diproses aman di server melalui cookie HTTP-only.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error ? <ErrorState message={error} /> : null}
        <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
          PIN Admin
          <input
            type="password"
            required
            autoComplete="current-password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN Admin"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] w-full rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
        >
          {loading ? "Memverifikasi..." : "Masuk Admin"}
        </button>
      </form>
    </Card>
  );
}
