"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, MessageCircle, Plus } from "lucide-react";
import type { ScheduleEvaluation } from "@/lib/domain/schedule";
import type { SparringDto } from "@/lib/services/sparring";
import {
  SPARRING_FORMATS,
  SPARRING_MODES,
  SPARRING_STATUSES,
} from "@/lib/validators/sparring-schedule";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
} from "@/components/ui/primitives";

export function SparringBoardClient({
  listings,
  availability,
}: {
  readonly listings: readonly SparringDto[];
  readonly availability: ScheduleEvaluation;
}) {
  const router = useRouter();
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);

  const [clubName, setClubName] = useState("");
  const [captainName, setCaptainName] = useState("");
  const [coach, setCoach] = useState("");
  const [contact1, setContact1] = useState("");
  const [contact2, setContact2] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("20:00 WIB");
  const [format, setFormat] = useState<string>("5v5");
  const [mode, setMode] = useState<string>("Online / Room FP");
  const [lineupText, setLineupText] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      listings.filter((item) => {
        if (formatFilter !== "ALL" && item.format !== formatFilter)
          return false;
        if (statusFilter !== "ALL" && item.status !== statusFilter)
          return false;
        return true;
      }),
    [listings, formatFilter, statusFilter]
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/sparring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clubName,
          coach,
          captainName,
          contact1,
          contact2,
          preferredDate,
          preferredTime,
          format,
          mode,
          lineupText,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error ?? "Gagal mendaftarkan sparring.");
      setClubName("");
      setCaptainName("");
      setCoach("");
      setContact1("");
      setContact2("");
      setLineupText("");
      setNotes("");
      setShowForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
          availability.isOpen
            ? "border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]"
            : "border-[#f5d08a] bg-[var(--color-warning-soft)] text-[var(--color-warning)]"
        }`}
      >
        <div>
          <p className="font-bold">
            {availability.isOpen
              ? "Pendaftaran Sparring Sedang DIBUKA"
              : "Pendaftaran Sparring Sedang DITUTUP"}
          </p>
          <p className="text-xs">
            {availability.reason} • Jadwal: {availability.summary} (WIB:{" "}
            {availability.wibTime})
          </p>
        </div>

        {availability.isOpen ? (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showForm ? "Tutup Formulir" : "Buka Jadwal Sparring"}</span>
          </button>
        ) : null}
      </div>

      {showForm && availability.isOpen ? (
        <Card>
          <h2 className="text-lg font-bold text-[var(--color-ink)]">
            Daftarkan Tim Cari Lawan Sparring
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Kontak WA di papan Sparring ditampilkan publik agar tim lawan bisa
            langsung menghubungi manajemen Anda tanpa antre Admin.
          </p>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error ? <ErrorState message={error} /> : null}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="Nama Club / Tim *"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                required
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                placeholder="Nama Manajer / Kapten *"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                value={coach}
                onChange={(e) => setCoach(e.target.value)}
                placeholder="Nama Coach (opsional)"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                required
                value={contact1}
                onChange={(e) => setContact1(e.target.value)}
                placeholder="WA Publik 1 (mis: 0812xxxx) *"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                value={contact2}
                onChange={(e) => setContact2(e.target.value)}
                placeholder="WA Publik 2 (opsional)"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder="Jam (mis: 20:00 WIB / Fleksibel)"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold"
              >
                {SPARRING_FORMATS.map((f) => (
                  <option key={f} value={f}>
                    Format: {f}
                  </option>
                ))}
              </select>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold"
              >
                {SPARRING_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                value={lineupText}
                onChange={(e) => setLineupText(e.target.value)}
                placeholder="Lineup pemain (opsional)"
                className="rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan tambahan (room, aturan, dll)"
                className="rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-[var(--color-accent)] px-6 text-sm font-bold text-white"
            >
              {saving ? "Mendaftarkan..." : "Publikasikan Jadwal Sparring"}
            </button>
          </form>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {["ALL", ...SPARRING_FORMATS].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormatFilter(f)}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-bold ${
              formatFilter === f
                ? "bg-[var(--color-accent)] text-white"
                : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)]"
            }`}
          >
            {f === "ALL" ? "Semua Format" : f}
          </button>
        ))}
        <span className="mx-1 h-4 w-px self-center bg-[var(--color-border)]" />
        {["ALL", ...SPARRING_STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-bold ${
              statusFilter === s
                ? "bg-[var(--color-surface-strong)] text-white"
                : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)]"
            }`}
          >
            {s === "ALL" ? "Semua Status" : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada jadwal sparring"
          description="Buka jadwal sparring pertama untuk tim Anda agar lawan komunitas bisa langsung menghubungi via WhatsApp."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      item.status === "Buka"
                        ? "green"
                        : item.status === "Penuh"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {item.status}
                  </Badge>
                  <div className="flex gap-1.5">
                    <Badge tone="neutral">{item.format}</Badge>
                    <Badge tone="neutral">{item.mode}</Badge>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold text-[var(--color-ink)]">
                  {item.clubName}
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Manajer/Kapten: <strong>{item.captainName}</strong>
                  {item.coach ? ` • Coach: ${item.coach}` : ""}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[var(--color-ink-muted)]">
                  {item.preferredDate ? (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      {item.preferredDate}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    {item.preferredTime}
                  </span>
                </div>

                {item.lineupText ? (
                  <p className="mt-3 rounded-lg bg-[var(--color-surface-subtle)] p-2.5 text-xs text-[var(--color-ink)]">
                    <strong>Lineup:</strong> {item.lineupText}
                  </p>
                ) : null}
                {item.notes ? (
                  <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
                    {item.notes}
                  </p>
                ) : null}
              </div>

              <div className="flex gap-2">
                <a
                  href={item.waUrl1}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-3 text-xs font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Ajak Sparring via WA</span>
                </a>
                {item.waUrl2 ? (
                  <a
                    href={item.waUrl2}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[var(--color-border-strong)] px-3 text-xs font-bold text-[var(--color-ink)]"
                  >
                    WA 2
                  </a>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
