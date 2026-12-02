import type { Metadata } from "next";
import Link from "next/link";
import { getReadyDb } from "@/db/ensure";
import { getCharacterByKey } from "@/lib/domain/characters";
import { incrementPageView } from "@/lib/services/analytics";
import { listMediaPosts } from "@/lib/services/media";
import { MEDIA_CATEGORIES } from "@/lib/validators/transfer-media";
import { Badge, EmptyState, SectionHeader } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Media & Berita Transfer",
  description:
    "Ruang berita komunitas Transfermarkt Flash Peak — transfer resmi, negosiasi, sparring, turnamen, dan poster TikTok.",
};

export default async function MediaPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ readonly cat?: string }>;
}) {
  const { cat } = await searchParams;
  const activeCat = cat ?? "ALL";
  const db = await getReadyDb();
  await incrementPageView(db, "media");
  const posts = await listMediaPosts(db, activeCat);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Fabrizio Romano Flash Peak Wire"
        title="Media & Berita Resmi Transfer"
        description="Berita otomatis terbit saat pendaftaran, verifikasi, negosiasi, dan transfer resmi. Publikasi manual & upload aset hanya oleh Admin."
      />

      <div className="flex flex-wrap gap-2">
        {["ALL", ...MEDIA_CATEGORIES].map((category) => {
          const active = activeCat === category;
          return (
            <Link
              key={category}
              href={
                category === "ALL"
                  ? "/media"
                  : `/media?cat=${encodeURIComponent(category)}`
              }
              className={`inline-flex min-h-[38px] items-center rounded-lg px-3 text-xs font-bold transition ${
                active
                  ? "bg-[var(--color-accent)] text-white"
                  : "border border-[var(--color-border)] bg-white text-[var(--color-ink-muted)] hover:border-[var(--color-accent)]"
              }`}
            >
              {category === "ALL" ? "Semua Berita" : category}
            </Link>
          );
        })}
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="Belum ada berita di kategori ini"
          description="Berita baru akan muncul otomatis saat ada aktivitas bursa atau dipublikasikan oleh Admin."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const char = post.characterKey
              ? getCharacterByKey(post.characterKey)
              : null;
            const thumb =
              post.assets.find((a) => a.type === "image")?.url ??
              char?.cardImagePath ??
              "/assets/brand/logo.jpg";
            return (
              <Link
                key={post.id}
                href={`/media/${post.slug}`}
                className="surface-card interactive-card flex flex-col overflow-hidden"
              >
                <div className="flex h-44 items-center justify-center bg-[var(--color-surface-subtle)] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={post.title}
                    loading="lazy"
                    className="max-h-full w-auto rounded-lg object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={post.isAuto ? "solid" : "green"}>
                        {post.category}
                      </Badge>
                      <span className="font-mono-num text-xs text-[var(--color-ink-muted)]">
                        {post.views} views
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-base font-bold text-[var(--color-ink)]">
                      {post.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {post.description}
                    </p>
                  </div>
                  <p className="font-mono-num mt-4 text-[11px] text-[var(--color-ink-muted)]">
                    {new Date(post.createdAt).toLocaleString("id-ID")}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
