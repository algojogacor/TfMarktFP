"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Trophy } from "lucide-react";
import type { TournamentSummaryDto } from "@/lib/services/tournaments-core";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
} from "@/components/ui/primitives";

const FORMAT_LABELS: Record<string, string> = {
  liga: "Liga (Round-Robin)",
  cup: "Cup (Knockout + BYE)",
  rrko: "RR-KO (Grup A/B → SF → Final)",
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
  const [format, setFormat] = useState<"liga" | "cup" | "rrko">("rrko");
  const [maxTeams, setMaxTeams] = useState(16);
  const [description, setDescription] = useState("");
  const [committeeCode, setCommitteeCode] = useState("");
  const [masterCode, setMasterCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--color-accent)] px-4 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{openCreate ? "Tutup Form" : "Buat Turnamen Baru"}</span>
        </button>
      </div>

      {openCreate ? (
        <Card>
          <h2 className="text-lg font-bold text-[var(--color-ink)]">
            Buat Turnamen 3 Mode
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            {isAdmin
              ? "Anda masuk sebagai Admin — dapat langsung membuat turnamen."
              : "Diperlukan Kode Panitia Master dari Admin untuk membuka turnamen baru."}
          </p>
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            {error ? <ErrorState message={error} /> : null}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Turnamen *"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <select
                value={format}
                onChange={(e) =>
                  setFormat(e.target.value as "liga" | "cup" | "rrko")
                }
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm font-semibold"
              >
                <option value="liga">Liga (Round-Robin)</option>
                <option value="cup">Cup (Knockout + BYE)</option>
                <option value="rrko">RR-KO (Grup A/B → SF → Final)</option>
              </select>
              <input
                type="number"
                min={2}
                max={100}
                required
                value={maxTeams}
                onChange={(e) => setMaxTeams(Number(e.target.value))}
                placeholder="Maksimal Tim (2–100)"
                className="font-mono-num min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              <input
                required
                value={committeeCode}
                onChange={(e) => setCommitteeCode(e.target.value)}
                placeholder="Buat Kode Panitia Turnamen Ini *"
                className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
              />
              {!isAdmin ? (
                <input
                  required
                  type="password"
                  value={masterCode}
                  onChange={(e) => setMasterCode(e.target.value)}
                  placeholder="Kode Panitia Master dari Admin *"
                  className="min-h-[42px] rounded-xl border border-[var(--color-border)] bg-white px-3 text-sm"
                />
              ) : null}
            </div>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat / hadiah turnamen (opsional)"
              className="w-full rounded-xl border border-[var(--color-border)] bg-white p-3 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-xl bg-[var(--color-accent)] px-6 text-sm font-bold text-white"
            >
              {saving ? "Membuat..." : "Simpan Turnamen"}
            </button>
          </form>
        </Card>
      ) : null}

      {tournaments.length === 0 ? (
        <EmptyState
          title="Belum ada turnamen aktif"
          description="Admin atau Panitia Master dapat membuat turnamen format Liga, Cup Knockout, atau RR-KO (2–100 tim)."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((trn) => (
            <Link
              key={trn.id}
              href={`/turnamen/${trn.id}`}
              className="surface-card interactive-card flex flex-col justify-between gap-4 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="solid">{trn.format.toUpperCase()}</Badge>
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
                <h3 className="mt-3 flex items-center gap-2 text-lg font-bold text-[var(--color-ink)]">
                  <Trophy className="h-4 w-4 text-[var(--color-accent)]" />
                  <span>{trn.name}</span>
                </h3>
                <p className="mt-1 text-xs font-semibold text-[var(--color-ink-muted)]">
                  {FORMAT_LABELS[trn.format] ?? trn.format}
                </p>
                {trn.description ? (
                  <p className="mt-2 line-clamp-2 text-xs text-[var(--color-ink-muted)]">
                    {trn.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs font-bold">
                <span className="font-mono-num text-[var(--color-ink-muted)]">
                  {trn.teamCount} / {trn.maxTeams} Tim
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--color-accent)]">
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
