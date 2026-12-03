"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Trash2, Trophy } from "lucide-react";
import type { TournamentSummaryDto } from "@/lib/services/tournaments-core";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
} from "@/components/ui/primitives";

const FORMAT_LABELS: Record<TournamentSummaryDto["format"], string> = {
  liga: "Liga",
  cup: "CUP Sistem Grup",
  rrko: "RR-KO",
};

export function AdminTournamentsTab({
  tournaments,
}: {
  readonly tournaments: readonly TournamentSummaryDto[];
}) {
  const router = useRouter();
  const [confirmTarget, setConfirmTarget] =
    useState<TournamentSummaryDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/tournaments/${confirmTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal menghapus turnamen.");
      }
      setConfirmTarget(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {error ? <ErrorState message={error} /> : null}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[var(--color-ink)] uppercase">
            <Trophy
              className="h-5 w-5 text-[var(--color-accent)]"
              aria-hidden="true"
            />
            <span>Moderasi Turnamen ({tournaments.length})</span>
          </h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/turnamen">
              <span>Buka Halaman Turnamen</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {tournaments.length === 0 ? (
          <EmptyState
            title="Belum ada turnamen"
            description="Turnamen yang dibuat oleh Admin atau EO rekanan akan muncul di daftar ini untuk dimoderasi."
          />
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {tournaments.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="solid">{FORMAT_LABELS[t.format]}</Badge>
                    <Badge
                      tone={
                        t.status === "Selesai"
                          ? "neutral"
                          : t.status === "Berlangsung"
                            ? "green"
                            : "warning"
                      }
                    >
                      {t.status}
                    </Badge>
                    {t.organizerName ? (
                      <Badge tone="outline">EO: {t.organizerName}</Badge>
                    ) : null}
                  </div>
                  <p className="font-display-score truncate text-xl font-extrabold text-[var(--color-ink)] uppercase">
                    {t.name}
                  </p>
                  <p className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                    Slot {t.teamCount}/{t.maxTeams} tim
                    {t.prizePool ? ` • Hadiah: ${t.prizePool}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/turnamen/${t.id}`}>
                      <span>Kelola</span>
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmTarget(t)}
                    aria-label={`Hapus turnamen ${t.name}`}
                    className="border-[#f5b8b8] text-[var(--color-danger)] hover:border-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Hapus Turnamen Permanen?"
        description={
          confirmTarget
            ? `Turnamen "${confirmTarget.name}" (${confirmTarget.teamCount} tim) beserta seluruh roster, jadwal laga, klasemen, statistik, dan voting di dalamnya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Ya, Hapus Turnamen"
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
