import type { Metadata } from "next";
import { getCachedMediaPosts, trackPageViewAsync } from "@/lib/cache";
import { SectionHeader } from "@/components/ui/primitives";
import { MediaFeedClient } from "@/components/media/MediaFeedClient";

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
  trackPageViewAsync("media");
  const [{ cat }, posts] = await Promise.all([
    searchParams,
    getCachedMediaPosts(),
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <SectionHeader
        eyebrow="Fabrizio Romano Flash Peak Wire"
        title="Media & Berita Resmi Transfer"
        description="Berita otomatis terbit saat pendaftaran, verifikasi, negosiasi, dan transfer resmi. Publikasi manual & upload aset hanya oleh Admin."
      />
      <MediaFeedClient initialPosts={posts} initialCategory={cat ?? "ALL"} />
    </main>
  );
}
