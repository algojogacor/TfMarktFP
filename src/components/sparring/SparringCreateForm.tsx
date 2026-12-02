"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  SPARRING_FORMATS,
  SPARRING_MODES,
} from "@/lib/validators/sparring-schedule";
import { Card, ErrorState } from "@/components/ui/primitives";

export function SparringCreateForm({
  onSuccess,
}: {
  readonly onSuccess: () => void;
}) {
  const router = useRouter();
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
      onSuccess();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-bold text-[var(--color-ink)]">
        Daftarkan Tim Cari Lawan Sparring
      </h2>
      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
        Kontak WA di papan Sparring ditampilkan publik agar tim lawan bisa
        langsung menghubungi manajemen Anda.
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
  );
}
