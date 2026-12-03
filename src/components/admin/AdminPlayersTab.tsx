"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { PlayerDto } from "@/lib/services/players";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";

export function AdminPlayersTab({
  players,
}: {
  readonly players: readonly PlayerDto[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    readonly id: string;
    readonly nick: string;
  } | null>(null);

  async function patchPlayer(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/players/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal memperbarui player.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmRemovePlayer() {
    if (!confirmTarget) return;
    const { id } = confirmTarget;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/players/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus player.");
      setConfirmTarget(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? <ErrorState message={error} /> : null}
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs font-bold text-[var(--color-ink-muted)] uppercase">
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3">Club &amp; Kontak</th>
              <th className="px-4 py-3">Valuasi</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {players.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-[var(--color-ink)]">{p.nick}</p>
                  <p className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                    {p.uid} • {p.position} • Rating {p.rating.toFixed(1)}
                  </p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-semibold">{p.clubName}</p>
                  <p className="font-mono-num text-[var(--color-ink-muted)]">
                    WA: {p.playerContact}
                  </p>
                </td>
                <td className="font-mono-num px-4 py-3 font-bold text-[var(--color-accent-strong)]">
                  {formatRupiah(p.valuation.transferRp)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <Badge tone={p.verified ? "green" : "warning"}>
                      {p.verified ? "Verified" : "Pending"}
                    </Badge>
                    <Badge tone="neutral">{p.transferStatus}</Badge>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {!p.verified ? (
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => patchPlayer(p.id, { verified: true })}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[var(--color-accent)] px-3 text-xs font-bold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verifikasi</span>
                      </button>
                    ) : null}
                    <select
                      aria-label={`Ubah status transfer ${p.nick}`}
                      disabled={busyId === p.id}
                      value={p.transferStatus}
                      onChange={(e) =>
                        patchPlayer(p.id, { transferStatus: e.target.value })
                      }
                      className="min-h-[36px] rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs font-semibold"
                    >
                      <option value="Siap Ditransfer">Siap Ditransfer</option>
                      <option value="Negosiasi">Negosiasi</option>
                      <option value="Tidak Dijual">Tidak Dijual</option>
                    </select>
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() =>
                        setConfirmTarget({ id: p.id, nick: p.nick })
                      }
                      aria-label={`Hapus ${p.nick}`}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg border border-[#f5b8b8] px-2.5 text-xs font-bold text-[var(--color-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Hapus Pemain Permanen?"
        description={
          confirmTarget
            ? `Pemain "${confirmTarget.nick}" beserta data valuasinya akan dihapus permanen dari direktori.`
            : ""
        }
        confirmLabel="Ya, Hapus Pemain"
        busy={busyId !== null}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void confirmRemovePlayer()}
      />
    </div>
  );
}
