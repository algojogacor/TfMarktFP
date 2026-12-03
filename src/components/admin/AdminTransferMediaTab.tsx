"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightLeft, Newspaper, Upload } from "lucide-react";
import { GAME_CHARACTERS } from "@/lib/domain/characters";
import { formatRupiah } from "@/lib/domain/pricing";
import { uploadToCloudinary } from "@/lib/client/image-upload";
import type { ClubDto } from "@/lib/services/clubs";
import type { MediaPostDto } from "@/lib/services/media";
import type { PlayerDto } from "@/lib/services/players";
import { MEDIA_CATEGORIES } from "@/lib/validators/transfer-media";
import { Card, ErrorState } from "@/components/ui/primitives";
import { AdminMediaModerationCard } from "./AdminMediaModerationCard";

export function AdminTransferMediaTab({
  players,
  clubs,
  mediaPosts,
}: {
  readonly players: readonly PlayerDto[];
  readonly clubs: readonly ClubDto[];
  readonly mediaPosts: readonly MediaPostDto[];
}) {
  const router = useRouter();
  const [playerId, setPlayerId] = useState(players[0]?.id ?? "");
  const [toFreeAgent, setToFreeAgent] = useState(false);
  const [toClubId, setToClubId] = useState(clubs[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferMsg, setTransferMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Admin Media publish state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("BERITA");
  const [characterKey, setCharacterKey] = useState<string>("");
  const [description, setDescription] = useState("");
  const [externalLink, setExternalLink] = useState("");
  const [uploadedAsset, setUploadedAsset] = useState<{
    url: string;
    publicId: string;
    type: "image" | "video";
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [mediaMsg, setMediaMsg] = useState<string | null>(null);

  const selectedPlayer = players.find((p) => p.id === playerId);

  async function handleTransfer(e: FormEvent) {
    e.preventDefault();
    setTransferring(true);
    setError(null);
    setTransferMsg(null);
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId,
          toClubId: toFreeAgent ? null : toClubId,
          toFreeAgent,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Transfer gagal.");
      setTransferMsg(
        `Transfer disahkan! Total ${formatRupiah(data.transfer.totalPaid)}. Berita otomatis terbit di /media/${data.transfer.mediaSlug}.`
      );
      setNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer gagal.");
    } finally {
      setTransferring(false);
    }
  }

  async function handleMediaUpload(
    file: File | undefined,
    type: "image" | "video"
  ) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const asset = await uploadToCloudinary(file, "media", type);
      setUploadedAsset(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  }

  async function handlePublishMedia(e: FormEvent) {
    e.preventDefault();
    setPublishing(true);
    setError(null);
    setMediaMsg(null);
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          characterKey: characterKey || null,
          description,
          externalLink,
          assets: uploadedAsset ? [uploadedAsset] : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal terbitkan berita.");
      setMediaMsg(`Berita terbit di /media/${data.post.slug}`);
      setTitle("");
      setDescription("");
      setExternalLink("");
      setUploadedAsset(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menerbitkan berita."
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      {error ? <ErrorState message={error} /> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--color-ink)]">
            <ArrowRightLeft className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Sahkan Transfer Resmi (Atomik)</span>
          </h2>
          <form onSubmit={handleTransfer} className="mt-4 space-y-3">
            <select
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold"
            >
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nick} ({p.clubName}) —{" "}
                  {formatRupiah(p.valuation.transferRp)}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={toFreeAgent}
                onChange={(e) => setToFreeAgent(e.target.checked)}
              />
              <span>Lepas sebagai Free Agent</span>
            </label>

            {!toFreeAgent ? (
              <select
                value={toClubId}
                onChange={(e) => setToClubId(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              >
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    Tujuan: {c.name} [{c.tag}]
                  </option>
                ))}
              </select>
            ) : null}

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Catatan transfer (opsional)"
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />

            {selectedPlayer ? (
              <div className="rounded-xl bg-[var(--color-surface-subtle)] p-3 text-xs">
                <p className="font-bold">
                  Total Bayar Perekrut:{" "}
                  {formatRupiah(selectedPlayer.valuation.split.totalPaid)}
                </p>
                <p className="mt-1 text-[var(--color-ink-muted)]">
                  Player: {formatRupiah(selectedPlayer.valuation.split.player)}{" "}
                  • Manajemen:{" "}
                  {formatRupiah(selectedPlayer.valuation.split.management)} •
                  Admin: {formatRupiah(selectedPlayer.valuation.split.admin)}
                </p>
              </div>
            ) : null}

            {transferMsg ? (
              <p className="rounded-lg bg-[var(--color-accent-soft)] p-2.5 text-xs font-semibold text-[var(--color-accent-strong)]">
                {transferMsg}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={transferring || !playerId}
              className="min-h-[44px] w-full rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white"
            >
              {transferring ? "Memproses Transfer..." : "Konfirmasi Transfer"}
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--color-ink)]">
            <Newspaper className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Publikasi Berita Media (Khusus Admin)</span>
          </h2>
          <form onSubmit={handlePublishMedia} className="mt-4 space-y-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul berita *"
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs font-bold"
              >
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={characterKey}
                onChange={(e) => setCharacterKey(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-xs"
              >
                <option value="">Tanpa Karakter</option>
                {GAME_CHARACTERS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Isi berita / pengumuman *"
              className="w-full rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm"
            />
            <input
              value={externalLink}
              onChange={(e) => setExternalLink(e.target.value)}
              placeholder="Tautan TikTok / YouTube (opsional, https://...)"
              className="min-h-[42px] w-full rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
            />

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-bold">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Mengunggah..." : "Upload Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], "image")
                  }
                  className="hidden"
                />
              </label>
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-bold">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Klip Pendek</span>
                <input
                  type="file"
                  accept="video/*"
                  disabled={uploading}
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], "video")
                  }
                  className="hidden"
                />
              </label>
              {uploadedAsset ? (
                <span className="text-xs font-semibold text-[var(--color-accent)]">
                  Aset {uploadedAsset.type} siap!
                </span>
              ) : null}
            </div>

            {mediaMsg ? (
              <p className="rounded-lg bg-[var(--color-accent-soft)] p-2.5 text-xs font-semibold text-[var(--color-accent-strong)]">
                {mediaMsg}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={publishing || uploading}
              className="min-h-[44px] w-full rounded-xl bg-[var(--color-surface-strong)] px-4 text-sm font-bold text-white"
            >
              {publishing ? "Menerbitkan..." : "Terbitkan Berita Media"}
            </button>
          </form>
        </Card>
      </div>

      <AdminMediaModerationCard posts={mediaPosts} />
    </div>
  );
}
