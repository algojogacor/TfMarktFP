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
  formatRupiah,
} from "@/lib/domain/pricing";
import { uploadToCloudinary } from "@/lib/client/image-upload";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";
import { CharacterShowcase } from "@/components/three/CharacterShowcase";

interface ClubOption {
  readonly id: string;
  readonly name: string;
  readonly tag: string;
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

  const valuation = useMemo(() => {
    const safeRating = Math.min(
      MAX_RATING,
      Math.max(MIN_RATING, Math.round((rating || MIN_RATING) * 10) / 10)
    );
    return calculatePlayerValuation({
      isFreeAgent,
      rating: safeRating,
      starsWc: Math.max(0, Math.floor(starsWc || 0)),
      mvpCount: Math.max(0, Math.floor(mvpCount || 0)),
      matchRanked: Math.max(0, Math.floor(matchRanked || 0)),
      juara: Math.max(0, Math.floor(juara || 0)),
      runnerUp: Math.max(0, Math.floor(runnerUp || 0)),
      peringkat3: Math.max(0, Math.floor(peringkat3 || 0)),
      besar4: Math.max(0, Math.floor(besar4 || 0)),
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
      setError(err instanceof Error ? err.message : "Gagal upload foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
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
      if (!res.ok) {
        throw new Error(data.error ?? "Pendaftaran gagal.");
      }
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
          Profil <strong>{nick}</strong> tercatat dengan status menunggu
          verifikasi Admin. Berita pendaftaran otomatis juga telah terbit di tab
          Media.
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

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]"
    >
      <Card className="space-y-5">
        {error ? <ErrorState message={error} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            UID Flash Peak *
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
              placeholder="Contoh: LEOZEO GAMING"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Posisi *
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
            Karakter Utama (12 Resmi) *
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
            <span>Saya Free Agent / Non-Club</span>
          </label>
          {!isFreeAgent ? (
            <select
              aria-label="Pilih Club"
              value={clubId}
              onChange={(e) => setClubId(e.target.value)}
              className="min-h-[40px] flex-1 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-ink)]"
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
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Rating (5.9–9.9) *
            <input
              type="number"
              step="0.1"
              min={MIN_RATING}
              max={MAX_RATING}
              required
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-bold"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Bintang WC (min 25) *
            <input
              type="number"
              min={MIN_WORLD_CLASS_STARS}
              required
              value={starsWc}
              onChange={(e) => setStarsWc(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-bold"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Total MVP Rank
            <input
              type="number"
              min={0}
              value={mvpCount}
              onChange={(e) => setMvpCount(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-bold"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Total Match Rank
            <input
              type="number"
              min={0}
              value={matchRanked}
              onChange={(e) => setMatchRanked(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-bold"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Juara 1
            <input
              type="number"
              min={0}
              value={juara}
              onChange={(e) => setJuara(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Runner Up
            <input
              type="number"
              min={0}
              value={runnerUp}
              onChange={(e) => setRunnerUp(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Juara 3
            <input
              type="number"
              min={0}
              value={peringkat3}
              onChange={(e) => setPeringkat3(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            4 Besar
            <input
              type="number"
              min={0}
              value={besar4}
              onChange={(e) => setBesar4(Number(e.target.value))}
              className="font-mono-num mt-1 min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Status Transfer
            <select
              value={transferStatus}
              onChange={(e) =>
                setTransferStatus(e.target.value as TransferStatus)
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            >
              {TRANSFER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            TikTok (Opsional)
            <input
              value={tiktok}
              onChange={(e) => setTiktok(e.target.value)}
              placeholder="@username"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Kontak WA Player (Disensor untuk Publik)
            <input
              value={playerContact}
              onChange={(e) => setPlayerContact(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
            Kontak WA Manajemen Club (Disensor untuk Publik)
            <input
              value={managerContact}
              onChange={(e) => setManagerContact(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-[var(--color-ink-muted)]">
          Catatan Prestasi Turnamen (Opsional)
          <textarea
            rows={2}
            value={achievementText}
            onChange={(e) => setAchievementText(e.target.value)}
            placeholder="Contoh: Runner Up Tur Sevbar FP, 4 Besar Tur Tomodaki"
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--color-border-strong)] p-3">
          <div className="text-xs text-[var(--color-ink-muted)]">
            <p className="font-semibold text-[var(--color-ink)]">
              Foto Profil (Opsional, dikompresi &lt; 300 KB)
            </p>
            <p>
              {avatarUrl
                ? "Foto berhasil diunggah ke Cloudinary."
                : "Jika kosong, otomatis memakai potret karakter Flash Peak."}
            </p>
          </div>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-xs font-bold text-[var(--color-ink)]">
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
          disabled={submitting || uploading}
          className="min-h-[48px] w-full rounded-xl bg-[var(--color-accent)] px-5 text-sm font-bold text-white transition hover:bg-[var(--color-accent-strong)] disabled:opacity-60"
        >
          {submitting ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran Player"}
        </button>
      </Card>

      <div className="space-y-4">
        <div className="sticky top-20 space-y-4">
          <CharacterShowcase
            characterKey={characterKey}
            customAvatarUrl={avatarUrl}
            heightClass="h-60"
          />
          <Card>
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider text-[var(--color-accent)] uppercase">
                Preview Valuasi Resmi
              </p>
              <Badge tone="solid">{valuation.tierLabel}</Badge>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-muted)]">Market Value</dt>
                <dd className="font-mono-num font-bold">
                  {formatRupiah(valuation.marketRp)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-muted)]">
                  Nilai Prestasi
                </dt>
                <dd className="font-mono-num font-bold">
                  {formatRupiah(valuation.prestasiRp)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-2">
                <dt className="font-bold">Nilai Transfer</dt>
                <dd className="font-mono-num text-lg font-bold text-[var(--color-accent-strong)]">
                  {formatRupiah(valuation.transferRp)}
                </dd>
              </div>
              <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
                <dt>Total Bayar Perekrut (+Rp 225)</dt>
                <dd className="font-mono-num font-semibold">
                  {formatRupiah(valuation.split.totalPaid)}
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-[var(--color-surface-subtle)] p-3 text-xs text-[var(--color-ink-muted)]">
              Data awal masuk berstatus <strong>Belum Terverifikasi</strong>{" "}
              hingga dicek Admin. Nomor kontak selalu disensor otomatis bagi
              pengunjung umum.
            </p>
          </Card>
        </div>
      </div>
    </form>
  );
}
