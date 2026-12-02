"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Card, ErrorState } from "@/components/ui/primitives";

export function AdminMasterCodeCard() {
  const [masterCode, setMasterCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/master-code", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal memperbarui kode.");
      setMasterCode("");
      setMsg(
        "Kode Panitia Master turnamen berhasil diperbarui (tersimpan ter-hash)."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui kode.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-[var(--color-accent)]" />
        <h3 className="text-base font-bold text-[var(--color-ink)]">
          Kode Panitia Master Turnamen
        </h3>
      </div>
      <p className="text-xs text-[var(--color-ink-muted)]">
        Diberikan kepada panitia tepercaya agar dapat membuka turnamen baru
        tanpa PIN Admin utama. Disimpan aman dalam bentuk salted scrypt hash.
      </p>
      {error ? <ErrorState message={error} /> : null}
      {msg ? (
        <p className="rounded-lg bg-[var(--color-accent-soft)] p-2.5 text-xs font-semibold text-[var(--color-accent-strong)]">
          {msg}
        </p>
      ) : null}
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          type="password"
          required
          minLength={4}
          value={masterCode}
          onChange={(e) => setMasterCode(e.target.value)}
          placeholder="Masukkan Kode Panitia Master baru (min 4 karakter)"
          className="min-h-[42px] flex-1 rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="min-h-[42px] rounded-xl bg-[var(--color-surface-strong)] px-4 text-xs font-bold text-white"
        >
          {saving ? "Menyimpan..." : "Perbarui Kode"}
        </button>
      </form>
    </Card>
  );
}
