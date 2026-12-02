"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Upload } from "lucide-react";
import {
  GAME_CHARACTERS,
  PLAYER_POSITIONS,
  TRANSFER_STATUSES,
  type CharacterKey,
  type PlayerPosition,
  type TransferStatus,
} from "@/lib/domain/characters";
import {
  MAX_RATING,
  MIN_RATING,
  MIN_WORLD_CLASS_STARS,
  calculatePlayerValuation,
} from "@/lib/domain/pricing";
import { uploadToCloudinary } from "@/lib/client/image-upload";
import { Card, ErrorState } from "@/components/ui/primitives";
import { RegisterValuationSidebar } from "./RegisterValuationSidebar";

interface ClubOption {
  readonly id: string;
  readonly name: string;
  readonly tag: string;
}

function validatePhoneOptional(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return "Nomor WhatsApp harus 10–15 digit angka (contoh: 081234567890).";
  }
  return null;
}

export function RegisterPlayerForm({
  clubs,
}: {
  readonly clubs: readonly ClubOption[];
}) {
  const router = useRouter();
  const [uid, setUid] = useState("");
  const [nick, setNick] = useState("");
  const [position, setPosition] = useState<PlayerPosition>("ST");
  const [isFreeAgent, setIsFreeAgent] = useState(false);
  const [clubId, setClubId] = useState<string>(clubs[0]?.id ?? "");
  const [characterKey, setCharacterKey] = useState<CharacterKey>("rafael");
  const [rating, setRating] = useState(7.5);
  const [starsWc, setStarsWc] = useState(MIN_WORLD_CLASS_STARS);
  const [mvpCount, setMvpCount] = useState(0);
  const [matchRanked, setMatchRanked] = useState(0);
  const [juara, setJuara] = useState(0);
  const [runnerUp, setRunnerUp] = useState(0);
  const [peringkat3, setPeringkat3] = useState(0);
  const [besar4, setBesar4] = useState(0);
  const [transferStatus, setTransferStatus] =
    useState<TransferStatus>("Siap Ditransfer");
  const [playerContact, setPlayerContact] = useState("");
  const [managerContact, setManagerContact] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [achievementText, setAchievementText] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarPublicId, setAvatarPublicId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const fieldErrors = useMemo(() => {
    const errs: Record<string, string> = {};
    if (Number.isNaN(rating) || rating < MIN_RATING || rating > MAX_RATING) {
      errs.rating = `Rating harus antara ${MIN_RATING} hingga ${MAX_RATING}.`;
    }
    if (Number.isNaN(starsWc) || starsWc < MIN_WORLD_CLASS_STARS) {
      errs.starsWc = `Minimal ${MIN_WORLD_CLASS_STARS} Bintang WC untuk mendaftar.`;
    }
    if (mvpCount < 0) errs.mvpCount = "Tidak boleh negatif.";
    if (matchRanked < 0) errs.matchRanked = "Tidak boleh negatif.";
    if (juara < 0) errs.juara = "Tidak boleh negatif.";
    if (runnerUp < 0) errs.runnerUp = "Tidak boleh negatif.";
    if (peringkat3 < 0) errs.peringkat3 = "Tidak boleh negatif.";
    if (besar4 < 0) errs.besar4 = "Tidak boleh negatif.";

    const waPlayerErr = validatePhoneOptional(playerContact);
    if (waPlayerErr) errs.playerContact = waPlayerErr;
    const waManagerErr = validatePhoneOptional(managerContact);
    if (waManagerErr) errs.managerContact = waManagerErr;
    return errs;
  }, [
    rating,
    starsWc,
    mvpCount,
    matchRanked,
    juara,
    runnerUp,
    peringkat3,
    besar4,
    playerContact,
    managerContact,
  ]);

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  const valuation = useMemo(() => {
    const safeRating = Math.min(
      MAX_RATING,
      Math.max(
        MIN_RATING,
        Math.round((Number.isFinite(rating) ? rating : MIN_RATING) * 10) / 10
      )
    );
    const clampNonNeg = (v: number) =>
      Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;

    return calculatePlayerValuation({
      isFreeAgent,
      rating: safeRating,
      starsWc: Math.max(MIN_WORLD_CLASS_STARS, clampNonNeg(starsWc)),
      mvpCount: clampNonNeg(mvpCount),
      matchRanked: clampNonNeg(matchRanked),
      juara: clampNonNeg(juara),
      runnerUp: clampNonNeg(runnerUp),
      peringkat3: clampNonNeg(peringkat3),
      besar4: clampNonNeg(besar4),
    });
  }, [
    isFreeAgent,
    rating,
    starsWc,
    mvpCount,
    matchRanked,
    juara,
    runnerUp,
    peringkat3,
    besar4,
  ]);

  async function handleAvatarChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadToCloudinary(file, "avatars", "image");
      setAvatarUrl(res.url);
      setAvatarPublicId(res.publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal unggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (hasFieldErrors) {
      setError("Periksa kembali kolom yang masih bertanda merah.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          nick,
          position,
          clubId: isFreeAgent ? null : clubId || null,
          isFreeAgent,
          characterKey,
          rating,
          starsWc,
          mvpCount,
          matchRanked,
          totalMatch: matchRanked,
          trophyCount: juara + runnerUp + peringkat3,
          juara,
          runnerUp,
          peringkat3,
          besar4,
          besar8: 0,
          besar16: 0,
          achievementText,
          transferStatus,
          tiktok,
          playerContact,
          managerContact,
          avatarUrl,
          avatarPublicId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Pendaftaran gagal.");
      setCreatedId(data.player.id);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pendaftaran gagal.");
    } finally {
      setSubmitting(false);
    }
  }

  if (createdId) {
    return (
      <Card className="border-[var(--color-accent)] text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--color-accent)]" />
        <h2 className="mt-3 text-xl font-bold text-[var(--color-ink)]">
          Pendaftaran Berhasil Dikirim
        </h2>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Profil <strong>{nick}</strong> tercatat menunggu verifikasi Admin.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => router.push(`/pemain/${createdId}`)}
            className="min-h-[44px] rounded-xl bg-[var(--color-accent)] px-5 text-sm font-bold text-white"
          >
            Lihat Profil Player
          </button>
          <button
            type="button"
            onClick={() => setCreatedId(null)}
            className="min-h-[44px] rounded-xl border border-[var(--color-border)] px-4 text-sm font-semibold"
          >
            Daftar Player Lain
          </button>
        </div>
      </Card>
    );
  }

  const numFields = [
    {
      key: "rating",
      label: "Rating (5.9–9.9) *",
      val: rating,
      set: setRating,
      step: "0.1",
      min: MIN_RATING,
      max: MAX_RATING,
    },
    {
      key: "starsWc",
      label: "Bintang WC (min 25) *",
      val: starsWc,
      set: setStarsWc,
      step: "1",
      min: MIN_WORLD_CLASS_STARS,
      max: 99999,
    },
    {
      key: "mvpCount",
      label: "Total MVP Rank",
      val: mvpCount,
      set: setMvpCount,
      step: "1",
      min: 0,
      max: 99999,
    },
    {
      key: "matchRanked",
      label: "Total Match Rank",
      val: matchRanked,
      set: setMatchRanked,
      step: "1",
      min: 0,
      max: 99999,
    },
    {
      key: "juara",
      label: "Juara 1",
      val: juara,
      set: setJuara,
      step: "1",
      min: 0,
      max: 500,
    },
    {
      key: "runnerUp",
      label: "Runner Up",
      val: runnerUp,
      set: setRunnerUp,
      step: "1",
      min: 0,
      max: 500,
    },
    {
      key: "peringkat3",
      label: "Juara 3",
      val: peringkat3,
      set: setPeringkat3,
      step: "1",
      min: 0,
      max: 500,
    },
    {
      key: "besar4",
      label: "4 Besar",
      val: besar4,
      set: setBesar4,
      step: "1",
      min: 0,
      max: 500,
    },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]"
    >
      <Card className="space-y-5">
        {error ? <ErrorState message={error} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            ID Akun Flash Peak *
            <input
              required
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Contoh: FP-10293"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Nickname In-Game *
            <input
              required
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              placeholder="Masukkan nickname akun"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Posisi Bermain *
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as PlayerPosition)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              {PLAYER_POSITIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Karakter Utama *
            <select
              value={characterKey}
              onChange={(e) => setCharacterKey(e.target.value as CharacterKey)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              {GAME_CHARACTERS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.name} ({c.primaryPosition})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[var(--color-surface-subtle)] p-3">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-bold text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={isFreeAgent}
              onChange={(e) => setIsFreeAgent(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Saya Free Agent (Tanpa Club)</span>
          </label>
          {!isFreeAgent ? (
            <select
              aria-label="Pilih Club"
              value={clubId}
              onChange={(e) => setClubId(e.target.value)}
              className="min-h-[40px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm"
            >
              <option value="">Tanpa Club Terdaftar</option>
              {clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} [{c.tag}]
                </option>
              ))}
            </select>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {numFields.map((f) => {
            const msg = fieldErrors[f.key];
            return (
              <label
                key={f.key}
                className="block text-xs font-semibold text-[var(--color-ink-muted)]"
              >
                {f.label}
                <input
                  type="number"
                  step={f.step}
                  min={f.min}
                  max={f.max}
                  value={Number.isNaN(f.val) ? "" : f.val}
                  onChange={(e) => f.set(Number(e.target.value))}
                  aria-invalid={Boolean(msg)}
                  className={`font-mono-num mt-1 min-h-[42px] w-full rounded-xl border bg-white px-3 text-sm font-bold text-[var(--color-ink)] ${
                    msg
                      ? "border-[var(--color-danger)]"
                      : "border-[var(--color-border)]"
                  }`}
                />
                {msg ? (
                  <span className="mt-1 block text-[11px] font-medium text-[var(--color-danger)]">
                    {msg}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Status Transfer
            <select
              value={transferStatus}
              onChange={(e) =>
                setTransferStatus(e.target.value as TransferStatus)
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
            >
              {TRANSFER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Akun TikTok (opsional)
            <input
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="Contoh: @username"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            WhatsApp Player (disensor di profil publik)
            <input
              value={playerContact}
              onChange={(e) => setPlayerContact(e.target.value)}
              placeholder="Contoh: 081234567890"
              aria-invalid={Boolean(fieldErrors.playerContact)}
              className={`mt-1 min-h-[44px] w-full rounded-xl border bg-white px-3 text-sm text-[var(--color-ink)] ${
                fieldErrors.playerContact
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.playerContact ? (
              <span className="mt-1 block text-[11px] font-medium text-[var(--color-danger)]">
                {fieldErrors.playerContact}
              </span>
            ) : null}
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            WhatsApp Manajemen Club (disensor di profil publik)
            <input
              value={managerContact}
              onChange={(e) => setManagerContact(e.target.value)}
              placeholder="Contoh: 081234567890"
              aria-invalid={Boolean(fieldErrors.managerContact)}
              className={`mt-1 min-h-[44px] w-full rounded-xl border bg-white px-3 text-sm text-[var(--color-ink)] ${
                fieldErrors.managerContact
                  ? "border-[var(--color-danger)]"
                  : "border-[var(--color-border)]"
              }`}
            />
            {fieldErrors.managerContact ? (
              <span className="mt-1 block text-[11px] font-medium text-[var(--color-danger)]">
                {fieldErrors.managerContact}
              </span>
            ) : null}
          </label>
        </div>

        <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
          Catatan Prestasi Turnamen (opsional)
          <textarea
            rows={2}
            value={achievementText}
            onChange={(e) => setAchievementText(e.target.value)}
            placeholder="Contoh: Juara 1 Turnamen Komunitas S1, Top Scorer"
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm text-[var(--color-ink)]"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--color-border-strong)] p-3 text-xs">
          <p className="text-[var(--color-ink-muted)]">
            {avatarUrl
              ? "Foto profil berhasil diunggah."
              : "Foto profil opsional (< 300 KB). Kosongkan untuk memakai potret karakter resmi."}
          </p>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 font-bold text-[var(--color-ink)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? "Mengunggah..." : "Pilih Foto"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => handleAvatarChange(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || uploading || hasFieldErrors}
          className="min-h-[48px] w-full rounded-xl bg-[var(--color-accent)] px-5 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran Player"}
        </button>
      </Card>

      <RegisterValuationSidebar
        characterKey={characterKey}
        avatarUrl={avatarUrl}
        valuation={valuation}
      />
    </form>
  );
}
