"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      window.dispatchEvent(new Event("tfp-admin-auth-change"));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md overflow-hidden p-0">
      <div className="pitch-scoreboard flex items-center gap-3.5 px-6 py-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[var(--color-pitch-signal)]">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl leading-none font-extrabold text-white uppercase">
            Panel Pengelola
          </h1>
          <p className="mt-1 text-xs text-[var(--color-ink-inverse-muted)]">
            Masukkan PIN Admin untuk mengakses panel pengelolaan.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-6">
        {error ? <ErrorState message={error} /> : null}
        <label className="block text-xs font-bold tracking-wide text-[var(--color-ink-muted)] uppercase">
          PIN Admin
          <Input
            type="password"
            required
            autoComplete="current-password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN Admin"
            className="mt-1.5"
          />
        </label>
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? "Memverifikasi..." : "Masuk Admin"}
        </Button>
      </form>
    </Card>
  );
}
