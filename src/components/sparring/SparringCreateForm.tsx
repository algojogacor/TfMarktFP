"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  SPARRING_FORMATS,
  SPARRING_MODES,
} from "@/lib/validators/sparring-schedule";
import { Button } from "@/components/ui/button";
import { Card, ErrorState } from "@/components/ui/primitives";

interface FieldErrors {
  clubName?: string;
  captainName?: string;
  contact1?: string;
  contact2?: string;
}

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validateFields(): FieldErrors {
    const next: FieldErrors = {};
    if (clubName.trim().length < 2) {
      next.clubName = "Nama Club / Tim wajib diisi minimal 2 karakter.";
    }
    if (captainName.trim().length < 2) {
      next.captainName =
        "Nama Manajer / Kapten wajib diisi minimal 2 karakter.";
    }
    const d1 = digitsOnly(contact1);
    if (d1.length < 10 || d1.length > 15) {
      next.contact1 =
        "Nomor WhatsApp wajib diisi 10–15 digit (contoh: 0812xxxxxxxx).";
    }
    if (contact2.trim().length > 0) {
      const d2 = digitsOnly(contact2);
      if (d2.length < 10 || d2.length > 15) {
        next.contact2 = "Nomor WhatsApp 2 harus 10–15 digit jika diisi.";
      }
    }
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setError("Mohon lengkapi kolom wajib yang ditandai merah di bawah.");
      return;
    }

    setSaving(true);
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

  const inputBase =
    "mt-1 min-h-[42px] w-full rounded-lg border bg-white px-3 text-sm text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/20";

  return (
    <Card>
      <h2 className="text-xl font-extrabold text-[var(--color-ink)] uppercase">
        Daftarkan Tim Cari Lawan Sparring
      </h2>
      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
        Kontak WA di papan Sparring ditampilkan publik agar tim lawan bisa
        langsung menghubungi manajemen Anda.
      </p>
      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        {error ? <ErrorState message={error} /> : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Nama Club / Tim *
            <input
              value={clubName}
              onChange={(e) => {
                setClubName(e.target.value);
                if (fieldErrors.clubName)
                  setFieldErrors((prev) => ({ ...prev, clubName: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.clubName)}
              placeholder="Contoh: Garuda Muda FC"
              className={`${inputBase} ${
                fieldErrors.clubName
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.clubName ? (
              <span className="mt-1 block text-[11px] font-semibold text-[var(--color-danger)]">
                {fieldErrors.clubName}
              </span>
            ) : null}
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Nama Manajer / Kapten *
            <input
              value={captainName}
              onChange={(e) => {
                setCaptainName(e.target.value);
                if (fieldErrors.captainName)
                  setFieldErrors((prev) => ({
                    ...prev,
                    captainName: undefined,
                  }));
              }}
              aria-invalid={Boolean(fieldErrors.captainName)}
              placeholder="Contoh: Coach Raka"
              className={`${inputBase} ${
                fieldErrors.captainName
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.captainName ? (
              <span className="mt-1 block text-[11px] font-semibold text-[var(--color-danger)]">
                {fieldErrors.captainName}
              </span>
            ) : null}
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Nama Coach (opsional)
            <input
              value={coach}
              onChange={(e) => setCoach(e.target.value)}
              placeholder="Contoh: Coach Dimas"
              className={`${inputBase} border-[var(--color-border)]`}
            />
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            WA Publik 1 *
            <input
              type="tel"
              value={contact1}
              onChange={(e) => {
                setContact1(e.target.value);
                if (fieldErrors.contact1)
                  setFieldErrors((prev) => ({ ...prev, contact1: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.contact1)}
              placeholder="Contoh: 0812xxxxxxxx"
              className={`${inputBase} ${
                fieldErrors.contact1
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.contact1 ? (
              <span className="mt-1 block text-[11px] font-semibold text-[var(--color-danger)]">
                {fieldErrors.contact1}
              </span>
            ) : null}
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            WA Publik 2 (opsional)
            <input
              type="tel"
              value={contact2}
              onChange={(e) => {
                setContact2(e.target.value);
                if (fieldErrors.contact2)
                  setFieldErrors((prev) => ({ ...prev, contact2: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.contact2)}
              placeholder="Contoh: 0813xxxxxxxx"
              className={`${inputBase} ${
                fieldErrors.contact2
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.contact2 ? (
              <span className="mt-1 block text-[11px] font-semibold text-[var(--color-danger)]">
                {fieldErrors.contact2}
              </span>
            ) : null}
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Tanggal Tanding (opsional)
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className={`${inputBase} border-[var(--color-border)]`}
            />
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Jam Main (WIB)
            <input
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              placeholder="Contoh: 20:00 WIB / Fleksibel"
              className={`${inputBase} border-[var(--color-border)]`}
            />
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Format Laga
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className={`${inputBase} border-[var(--color-border)] font-semibold`}
            >
              {SPARRING_FORMATS.map((f) => (
                <option key={f} value={f}>
                  Format: {f}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Mode Pertandingan
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className={`${inputBase} border-[var(--color-border)] font-semibold`}
            >
              {SPARRING_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Lineup Pemain (opsional)
            <textarea
              rows={2}
              value={lineupText}
              onChange={(e) => setLineupText(e.target.value)}
              placeholder="Daftar pemain atau posisi inti"
              className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-bold text-[var(--color-ink-muted)]">
            Catatan Tambahan (opsional)
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Info room, aturan main, dll."
              className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-3 text-sm text-[var(--color-ink)]"
            />
          </label>
        </div>

        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Mendaftarkan..." : "Publikasikan Jadwal Sparring"}
        </Button>
      </form>
    </Card>
  );
}
