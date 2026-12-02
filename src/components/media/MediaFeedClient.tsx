"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { getCharacterByKey } from "@/lib/domain/characters";
import { formatDateTimeWib } from "@/lib/format-date";
import type { MediaPostDto } from "@/lib/services/media";
import { MEDIA_CATEGORIES } from "@/lib/validators/transfer-media";
import { Badge, EmptyState } from "@/components/ui/primitives";

interface MediaFeedClientProps {
  readonly initialPosts: readonly MediaPostDto[];
  readonly initialCategory: string;
}

export function MediaFeedClient({
  initialPosts,
  initialCategory,
}: MediaFeedClientProps) {
  const validInitial =
    initialCategory === "ALL" ||
    MEDIA_CATEGORIES.includes(
      initialCategory as (typeof MEDIA_CATEGORIES)[number]
    )
      ? initialCategory
      : "ALL";
  const [activeCat, setActiveCat] = useState<string>(validInitial);

  const visiblePosts = useMemo(() => {
    if (activeCat === "ALL") return initialPosts;
    return initialPosts.filter((p) => p.category === activeCat);
  }, [initialPosts, activeCat]);

  function handleSelectCategory(category: string) {
    setActiveCat(category);
    if (typeof window !== "undefined") {
      const nextUrl =
        category === "ALL"
          ? "/media"
          : `/media?cat=${encodeURIComponent(category)}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {["ALL", ...MEDIA_CATEGORIES].map((category) => {
          const active = activeCat === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => handleSelectCategory(category)}
              aria-pressed={active}
              className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-[4px] px-3 text-xs font-bold tracking-wide uppercase transition-colors ${
                active
                  ? "bg-[var(--color-surface-strong)] text-white"
                  : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-ink)]"
              }`}
            >
              {category === "ALL" ? "Semua Berita" : category}
            </button>
          );
        })}
      </div>

      {visiblePosts.length === 0 ? (
        <EmptyState
          title="Belum ada berita di kategori ini"
          description="Berita baru akan muncul otomatis saat ada aktivitas bursa atau dipublikasikan oleh Admin."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => {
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
                    <h2 className="mt-2.5 text-xl leading-snug font-extrabold text-[var(--color-ink)] uppercase">
                      {post.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                      {post.description}
                    </p>
                  </div>
                  <p className="font-mono-num mt-4 text-[11px] text-[var(--color-ink-muted)]">
                    {formatDateTimeWib(post.createdAt)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
