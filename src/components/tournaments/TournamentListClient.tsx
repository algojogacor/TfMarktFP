"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Trophy, Upload } from "lucide-react";
import { uploadToCloudinary } from "@/lib/client/image-upload";
import type { TournamentSummaryDto } from "@/lib/services/tournaments-core";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
} from "@/components/ui/primitives";

const FORMAT_LABELS: Record<string, string> = {
  liga: "Liga (Round-Robin Penuh)",
  cup: "CUP Sistem Grup (Multi-Grup → Gugur)",
  rrko: "RR-KO (Grup A/B → Semifinal → Final)",
};

export function TournamentListClient({
  tournaments,
  isAdmin,
}: {
  readonly tournaments: readonly TournamentSummaryDto[];
  readonly isAdmin: boolean;
}) {
  const router = useRouter();
  const [openCreate, setOpenCreate] = useState(false);
  const [name, setName] = useState("");
  const [format, setFormat] = useState<"liga" | "cup" | "rrko">("cup");
  const [maxTeams, setMaxTeams] = useState(16);
  const [groupSize, setGroupSize] = useState(4);
  const [doubleLeg, setDoubleLeg] = useState(false);
  const [thirdPlaceMatch, setThirdPlaceMatch] = useState(true);
  const [organizerName, setOrganizerName] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [entryFee, setEntryFee] = useState("");
  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [bannerPublicId, setBannerPublicId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState("");
  const [committeeCode, setCommitteeCode] = useState("");
  const [masterCode, setMasterCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBannerUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadToCloudinary(file, "tournaments", "image");
      setBannerUrl(res.url);
      setBannerPublicId(res.publicId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah poster turnamen."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          format,
          maxTeams,
          groupSize,
          doubleLeg,
          thirdPlaceMatch,
          organizerName,
          prizePool,
          entryFee,
          contactWhatsapp,
          bannerUrl,
          bannerPublicId,
          description,
          committeeCode,
          masterCode: isAdmin ? null : masterCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat turnamen.");
      router.push(`/turnamen/${data.tournament.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat turnamen.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpenCreate((prev) => !prev)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{openCreate ? "Tutup Form" : "Buat Turnamen Baru"}</span>
        </button>
      </div>

      {openCreate ? (
        <Card>
          <h2 className="text-lg font-bold text-[var(--color-ink)]">
            Buat Turnamen Baru (Maks 100 Tim)
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            {isAdmin
              ? "Anda masuk sebagai Admin — dapat langsung membuka turnamen baru untuk komunitas atau EO rekanan."
              : "Diperlukan kode otorisasi dari Admin untuk membuka turnamen baru."}
          </p>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            {error ? <ErrorState message={error} /> : null}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Nama Turnamen *
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Flash Peak Cup S2"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Format Turnamen *
                <select
                  value={format}
                  onChange={(e) =>
                    setFormat(e.target.value as "liga" | "cup" | "rrko")
                  }
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
                >
                  <option value="cup">
                    CUP Sistem Grup (Multi-Grup → Gugur)
                  </option>
                  <option value="rrko">
                    RR-KO (2 Grup A/B → Semifinal → Final)
                  </option>
                  <option value="liga">Liga (1 Klasemen Round-Robin)</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Maksimal Tim (2–100) *
                <input
                  type="number"
                  min={2}
                  max={100}
                  required
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(Number(e.target.value))}
                  className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              {format === "cup" ? (
                <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                  Jumlah Tim per Grup (3–8)
                  <input
                    type="number"
                    min={3}
                    max={8}
                    value={groupSize}
                    onChange={(e) => setGroupSize(Number(e.target.value))}
                    className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                  />
                </label>
              ) : null}

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Nama Penyelenggara / EO
                <input
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="Contoh: LEOZEO GAMING / EO Rekanan"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Total Hadiah (Prize Pool)
                <input
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder="Contoh: Rp 1.000.000 + Trofi"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Biaya Pendaftaran
                <input
                  value={entryFee}
                  onChange={(e) => setEntryFee(e.target.value)}
                  placeholder="Contoh: Gratis atau Rp 25.000 / tim"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                WhatsApp Panitia EO (opsional)
                <input
                  value={contactWhatsapp}
                  onChange={(e) => setContactWhatsapp(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                Buat Kode Panitia Turnamen Ini *
                <input
                  required
                  value={committeeCode}
                  onChange={(e) => setCommitteeCode(e.target.value)}
                  placeholder="Minimal 4 karakter (untuk kelola skor)"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                />
              </label>

              {!isAdmin ? (
                <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
                  Kode Otorisasi Admin *
                  <input
                    required
                    type="password"
                    value={masterCode}
                    onChange={(e) => setMasterCode(e.target.value)}
                    placeholder="Kode khusus dari Admin"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
                  />
                </label>
              ) : null}
            </div>

            {format === "liga" && maxTeams > 20 ? (
              <p className="rounded-lg bg-[var(--color-warning-soft)] px-3 py-2 text-xs text-[var(--color-warning)]">
                Catatan: Format Liga di atas 20 tim menghasilkan sangat banyak
                pekan pertandingan. Untuk peserta besar (hingga 100 tim), format{" "}
                <strong>CUP Sistem Grup</strong> jauh lebih ringkas dan cepat.
              </p>
            ) : null}

            <div className="flex flex-wrap gap-4 rounded-xl bg-[var(--color-surface-subtle)] p-3 text-xs font-semibold text-[var(--color-ink)]">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={doubleLeg}
                  onChange={(e) => setDoubleLeg(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span>2 Leg (Home–Away) pada Liga / Fase Grup</span>
              </label>
              {format !== "liga" ? (
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={thirdPlaceMatch}
                    onChange={(e) => setThirdPlaceMatch(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <span>Aktifkan Laga Perebutan Juara 3</span>
                </label>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--color-border-strong)] p-3 text-xs">
              <p className="text-[var(--color-ink-muted)]">
                {bannerUrl
                  ? "Poster/banner turnamen berhasil diunggah."
                  : "Poster/banner turnamen EO opsional (< 300 KB)."}
              </p>
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 font-bold text-[var(--color-ink)]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploading ? "Mengunggah..." : "Unggah Poster"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => void handleBannerUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>

            <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Deskripsi &amp; Peraturan Singkat (opsional)
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jadwal main, aturan khusus room, atau info sponsor"
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm text-[var(--color-ink)]"
              />
            </label>

            <button
              type="submit"
              disabled={saving || uploading}
              className="min-h-[44px] rounded-xl bg-[var(--color-accent)] px-6 text-sm font-bold text-white disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Terbitkan Turnamen"}
            </button>
          </form>
        </Card>
      ) : null}

      {tournaments.length === 0 ? (
        <EmptyState
          title="Belum ada turnamen aktif"
          description="Admin atau panitia rekanan dapat membuka turnamen format Liga, CUP Sistem Grup, atau RR-KO (hingga 100 tim)."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((trn) => (
            <Link
              key={trn.id}
              href={`/turnamen/${trn.id}`}
              className="surface-card interactive-card flex flex-col justify-between gap-4 overflow-hidden p-5"
            >
              <div>
                {trn.bannerUrl ? (
                  <div className="mb-3 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={trn.bannerUrl}
                      alt={trn.name}
                      loading="lazy"
                      className="h-36 w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="solid">
                    {trn.format === "cup"
                      ? "CUP GRUP"
                      : trn.format.toUpperCase()}
                  </Badge>
                  <Badge
                    tone={
                      trn.status === "Pendaftaran"
                        ? "green"
                        : trn.status === "Berlangsung"
                          ? "gold"
                          : "neutral"
                    }
                  >
                    {trn.status}
                  </Badge>
                </div>
                <h3 className="mt-3 flex items-center gap-1.5 text-lg font-bold text-[var(--color-ink)]">
                  <Trophy
                    className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <span>{trn.name}</span>
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--color-accent-strong)]">
                  {FORMAT_LABELS[trn.format] ?? trn.format}
                </p>
                {trn.organizerName ? (
                  <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                    Penyelenggara: <strong>{trn.organizerName}</strong>
                  </p>
                ) : null}
                {trn.prizePool || trn.entryFee ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {trn.prizePool ? (
                      <Badge tone="gold">Hadiah: {trn.prizePool}</Badge>
                    ) : null}
                    {trn.entryFee ? (
                      <Badge tone="neutral">Biaya: {trn.entryFee}</Badge>
                    ) : null}
                  </div>
                ) : null}
                {trn.description ? (
                  <p className="mt-2 line-clamp-2 text-xs text-[var(--color-ink-muted)]">
                    {trn.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs">
                <span className="font-mono-num font-bold text-[var(--color-ink)]">
                  {trn.teamCount} / {trn.maxTeams} Tim
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[var(--color-accent)]">
                  Buka Turnamen <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
