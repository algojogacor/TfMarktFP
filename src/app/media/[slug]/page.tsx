import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getReadyDb } from "@/db/ensure";
import { trackMediaViewAsync } from "@/lib/cache";
import { getCharacterByKey } from "@/lib/domain/characters";
import { formatDateTimeWib } from "@/lib/format-date";
import { buildTikTokCaption, getMediaBySlug } from "@/lib/services/media";
import { Badge, Card } from "@/components/ui/primitives";
import { TransferPosterGenerator } from "@/components/media/TransferPosterGenerator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Berita Media",
};

export default async function MediaDetailPage({
  params,
}: {
  readonly params: Promise<{ readonly slug: string }>;
}) {
  const { slug } = await params;
  const db = await getReadyDb();
  const post = await getMediaBySlug(db, slug, false);
  if (!post) notFound();
  trackMediaViewAsync(post.id);

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");
  const shareUrl = `${siteUrl}/media/${post.slug}`;
  const caption = buildTikTokCaption(post, siteUrl);
  const char = post.characterKey ? getCharacterByKey(post.characterKey) : null;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Link
        href="/media"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Ruang Media</span>
      </Link>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge tone="solid">{post.category}</Badge>
            {post.isAuto ? (
              <Badge tone="neutral">Otomatis Sistem</Badge>
            ) : (
              <Badge tone="green">Publikasi Admin</Badge>
            )}
          </div>
          <span className="font-mono-num text-xs text-[var(--color-ink-muted)]">
            {post.views} tayangan • {formatDateTimeWib(post.createdAt)}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-[var(--color-ink)] sm:text-3xl">
          {post.title}
        </h1>

        {post.assets.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {post.assets.map((asset, idx) =>
              asset.type === "video" ? (
                <video
                  key={idx}
                  src={asset.url}
                  controls
                  playsInline
                  className="max-h-96 w-full rounded-xl border border-[var(--color-border)] bg-black"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  key={idx}
                  src={asset.url}
                  alt={post.title}
                  className="max-h-96 w-full rounded-xl border border-[var(--color-border)] object-cover"
                />
              )
            )}
          </div>
        ) : char ? (
          <div className="flex justify-center rounded-xl bg-[var(--color-surface-subtle)] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={char.cardImagePath}
              alt={char.name}
              className="max-h-72 w-auto rounded-lg object-contain"
            />
          </div>
        ) : null}

        <p className="text-sm leading-relaxed whitespace-pre-wrap text-[var(--color-ink)]">
          {post.description}
        </p>

        {post.externalLink ? (
          <a
            href={post.externalLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-soft)] px-4 text-xs font-bold text-[var(--color-accent-strong)]"
          >
            <span>Buka Tautan Video / Sumber Eksternal</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </Card>

      <TransferPosterGenerator
        post={post}
        caption={caption}
        shareUrl={shareUrl}
      />
    </main>
  );
}
