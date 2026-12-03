"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Newspaper, Trash2 } from "lucide-react";
import { formatDateTimeWib } from "@/lib/format-date";
import type { MediaPostDto } from "@/lib/services/media";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge, Card, ErrorState } from "@/components/ui/primitives";

export function AdminMediaModerationCard({
  posts,
}: {
  readonly posts: readonly MediaPostDto[];
}) {
  const router = useRouter();
  const [confirmTarget, setConfirmTarget] = useState<MediaPostDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/media/${confirmTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal menghapus artikel media.");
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
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--color-ink)] uppercase">
          <Newspaper
            className="h-4 w-4 text-[var(--color-accent)]"
            aria-hidden="true"
          />
          <span>Moderasi Daftar Artikel Media ({posts.length})</span>
        </h3>
        <Button asChild size="sm" variant="outline">
          <Link href="/media">
            <span>Buka Ruang Media</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {error ? <ErrorState message={error} /> : null}

      {posts.length === 0 ? (
        <p className="text-sm text-[var(--color-ink-muted)]">
          Belum ada artikel media terpublikasi.
        </p>
      ) : (
        <div className="divide-y divide-[var(--color-border)]">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={post.isAuto ? "solid" : "green"}>
                    {post.category}
                  </Badge>
                  <Badge tone="neutral">
                    {post.isAuto ? "Rilis Resmi" : "Publikasi Admin"}
                  </Badge>
                  <span className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                    {formatDateTimeWib(post.createdAt)} • {post.views} tayangan
                  </span>
                </div>
                <p className="truncate font-bold text-[var(--color-ink)]">
                  {post.title}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/media/${post.slug}`}>
                    <span>Buka</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmTarget(post)}
                  aria-label={`Hapus artikel ${post.title}`}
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

      <ConfirmDialog
        open={confirmTarget !== null}
        title="Hapus Artikel Media?"
        description={
          confirmTarget
            ? `Artikel "${confirmTarget.title}" akan dihapus permanen dari Ruang Media dan Beranda.`
            : ""
        }
        confirmLabel="Ya, Hapus Artikel"
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </Card>
  );
}
