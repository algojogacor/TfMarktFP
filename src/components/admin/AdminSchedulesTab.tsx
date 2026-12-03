"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Trash2 } from "lucide-react";
import {
  DAY_NAMES_ID,
  type ScheduleConfig,
  type ScheduleMode,
} from "@/lib/domain/schedule";
import type { SparringDto } from "@/lib/services/sparring";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Card, ErrorState } from "@/components/ui/primitives";
import { AdminMasterCodeCard } from "./AdminMasterCodeCard";

function ScheduleEditorCard({
  feature,
  title,
  initial,
}: {
  readonly feature: "sparring" | "transfer";
  readonly title: string;
  readonly initial: ScheduleConfig;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<ScheduleMode>(initial.mode);
  const [days, setDays] = useState<number[]>([...initial.days]);
  const [startDate, setStartDate] = useState(initial.startDate ?? "");
  const [endDate, setEndDate] = useState(initial.endDate ?? "");
  const [startTime, setStartTime] = useState(initial.startTime);
  const [endTime, setEndTime] = useState(initial.endTime);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function toggleDay(dayIdx: number) {
    setDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort((a, b) => a - b)
    );
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/schedules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature,
          config: {
            mode,
            days,
            startDate: startDate || null,
            endDate: endDate || null,
            startTime,
            endTime,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menyimpan jadwal.");
      setSavedMsg("Jadwal WIB berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-[var(--color-accent)]" />
        <h3 className="text-base font-bold text-[var(--color-ink)]">{title}</h3>
      </div>

      {error ? <ErrorState message={error} /> : null}
      {savedMsg ? (
        <p className="rounded-lg bg-[var(--color-accent-soft)] p-2.5 text-xs font-semibold text-[var(--color-accent-strong)]">
          {savedMsg}
        </p>
      ) : null}

      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["buka", "Buka Selalu"],
            ["tutup", "Tutup Selalu"],
            ["jadwal", "Jadwal WIB"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`min-h-[40px] rounded-lg text-xs font-bold ${
              mode === m
                ? "bg-[var(--color-accent)] text-white"
                : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "jadwal" ? (
        <div className="space-y-3 rounded-xl bg-[var(--color-surface-subtle)] p-3">
          <div className="flex flex-wrap gap-1.5">
            {DAY_NAMES_ID.map((name, idx) => (
              <button
                key={name}
                type="button"
                onClick={() => toggleDay(idx)}
                className={`min-h-[34px] rounded-md px-2.5 text-xs font-bold ${
                  days.includes(idx)
                    ? "bg-[var(--color-surface-strong)] text-white"
                    : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)]"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="text-xs font-semibold text-[var(--color-ink-muted)]">
              Tanggal Mulai
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs text-[var(--color-ink)]"
              />
            </label>
            <label className="text-xs font-semibold text-[var(--color-ink-muted)]">
              Tanggal Selesai
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs text-[var(--color-ink)]"
              />
            </label>
            <label className="text-xs font-semibold text-[var(--color-ink-muted)]">
              Jam Mulai (WIB)
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs text-[var(--color-ink)]"
              />
            </label>
            <label className="text-xs font-semibold text-[var(--color-ink-muted)]">
              Jam Tutup (WIB)
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs text-[var(--color-ink)]"
              />
            </label>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        disabled={saving}
        onClick={handleSave}
        className="min-h-[42px] w-full rounded-xl bg-[var(--color-surface-strong)] text-xs font-bold text-white"
      >
        {saving ? "Menyimpan..." : "Simpan Jadwal"}
      </button>
    </Card>
  );
}

export function AdminSchedulesTab({
  sparringSchedule,
  transferSchedule,
  sparrings,
}: {
  readonly sparringSchedule: ScheduleConfig;
  readonly transferSchedule: ScheduleConfig;
  readonly sparrings: readonly SparringDto[];
}) {
  const router = useRouter();
  const [confirmTarget, setConfirmTarget] = useState<{
    readonly id: string;
    readonly clubName: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/sparring/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function confirmRemoveSparring() {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/sparring/${confirmTarget.id}`, { method: "DELETE" });
      setConfirmTarget(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <ScheduleEditorCard
          feature="transfer"
          title="Jadwal Jendela Transfer Pemain (WIB)"
          initial={transferSchedule}
        />
        <ScheduleEditorCard
          feature="sparring"
          title="Jadwal Pendaftaran Sparring (WIB)"
          initial={sparringSchedule}
        />
      </div>

      <AdminMasterCodeCard />

      <Card className="space-y-3">
        <h3 className="text-base font-bold text-[var(--color-ink)]">
          Moderasi Daftar Sparring ({sparrings.length})
        </h3>
        {sparrings.length === 0 ? (
          <p className="text-sm text-[var(--color-ink-muted)]">
            Belum ada jadwal sparring.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {sparrings.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div>
                  <p className="font-bold">{s.clubName}</p>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    {s.captainName} • {s.format} • {s.mode} • {s.preferredTime}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status sparring ${s.clubName}`}
                    value={s.status}
                    onChange={(e) => updateStatus(s.id, e.target.value)}
                    className="min-h-[36px] rounded-lg border border-[var(--color-border)] bg-white px-2 text-xs font-semibold"
                  >
                    <option value="Buka">Tersedia</option>
                    <option value="Penuh">Penuh</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({ id: s.id, clubName: s.clubName })
                    }
                    aria-label={`Hapus ${s.clubName}`}
                    className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[#f5b8b8] text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Hapus Jadwal Sparring?"
        description={
          confirmTarget
            ? `Jadwal sparring "${confirmTarget.clubName}" akan dihapus dari papan sparring.`
            : ""
        }
        confirmLabel="Ya, Hapus Jadwal"
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void confirmRemoveSparring()}
      />
    </div>
  );
}
