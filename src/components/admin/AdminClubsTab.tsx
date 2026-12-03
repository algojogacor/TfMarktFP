"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { ClubDto } from "@/lib/services/clubs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";

export function AdminClubsTab({
  clubs,
}: {
  readonly clubs: readonly ClubDto[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [manager, setManager] = useState("");
  const [contact, setContact] = useState("");
  const [city, setCity] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    readonly id: string;
    readonly name: string;
  } | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/clubs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, tag, manager, contact, city }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menambah club.");
      setName("");
      setTag("");
      setManager("");
      setContact("");
      setCity("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan club.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!confirmTarget) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/clubs/${confirmTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setError("Gagal menghapus club.");
        return;
      }
      setConfirmTarget(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
      <Card>
        <h2 className="text-base font-bold text-[var(--color-ink)]">
          Tambah Club Baru
        </h2>
        <form onSubmit={handleCreate} className="mt-4 space-y-3">
          {error ? <ErrorState message={error} /> : null}
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Club *"
            className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              maxLength={8}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="Tag (mis: TAG) *"
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm uppercase"
            />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Kota (opsional)"
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </div>
          <input
            required
            value={manager}
            onChange={(e) => setManager(e.target.value)}
            placeholder="Nama Manajer *"
            className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
          />
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Kontak WA Manajer (10–15 digit)"
            className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Club"}</span>
          </button>
        </form>
      </Card>

      <div className="space-y-3">
        {clubs.map((c) => (
          <Card key={c.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Badge tone="solid">{c.tag}</Badge>
                <p className="truncate font-bold text-[var(--color-ink)]">
                  {c.name}
                </p>
              </div>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Manajer: {c.manager} • WA: {c.contact} • {c.playerCount} pemain
                • Skuad {formatRupiah(c.totalSquadTransferRp)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmTarget({ id: c.id, name: c.name })}
              aria-label={`Hapus ${c.name}`}
              className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-[#f5b8b8] text-[var(--color-danger)]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Hapus Club Permanen?"
        description={
          confirmTarget
            ? `Club "${confirmTarget.name}" akan dihapus dari direktori club.`
            : ""
        }
        confirmLabel="Ya, Hapus Club"
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
