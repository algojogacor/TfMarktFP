import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { sendTelegramAnnouncement } from "@/lib/integrations/telegram";
import { jsonError, ServiceError } from "@/lib/services/http";
import { createAdminMediaPost, listMediaPosts } from "@/lib/services/media";
import { mediaCreateSchema } from "@/lib/validators/transfer-media";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const db = await getReadyDb();
    const posts = await listMediaPosts(
      db,
      searchParams.get("cat") ?? undefined
    );
    return NextResponse.json({ posts });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(
        401,
        "UNAUTHORIZED",
        "Publikasi berita & upload media khusus Admin."
      );
    }
    const parsed = mediaCreateSchema.parse(await request.json());
    const db = await getReadyDb();
    const post = await createAdminMediaPost(db, parsed);
    revalidateMarketTags(CACHE_TAGS.media, CACHE_TAGS.home);
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ).replace(/\/+$/, "");

    const firstImage = post.assets.find((a) => a.type === "image")?.url ?? null;
    const telegram = await sendTelegramAnnouncement({
      category: post.category,
      title: post.title,
      description: post.description,
      linkUrl: `${siteUrl}/media/${post.slug}`,
      photoUrl: firstImage,
    });

    return NextResponse.json({ post, telegram }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
