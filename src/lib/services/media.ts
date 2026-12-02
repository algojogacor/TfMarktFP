import { randomUUID } from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { mediaPosts, type MediaPostRow } from "@/db/schema";
import type { MediaCreateInput } from "@/lib/validators/transfer-media";
import { recordAuditLog } from "./analytics";
import { ServiceError } from "./http";
import { slugify } from "./players";

export interface MediaAssetItem {
  readonly url: string;
  readonly publicId: string | null;
  readonly type: "image" | "video";
}

export interface MediaPostDto {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly characterKey: string | null;
  readonly description: string;
  readonly externalLink: string | null;
  readonly isAuto: boolean;
  readonly assets: readonly MediaAssetItem[];
  readonly views: number;
  readonly createdAt: number;
}

function parseAssets(raw: string): MediaAssetItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MediaAssetItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as MediaAssetItem).url === "string"
    );
  } catch {
    return [];
  }
}

export function toMediaDto(row: MediaPostRow): MediaPostDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    characterKey: row.characterKey,
    description: row.description,
    externalLink: row.externalLink,
    isAuto: row.isAuto,
    assets: parseAssets(row.assetsJson),
    views: row.views,
    createdAt: row.createdAt.getTime(),
  };
}

export async function listMediaPosts(
  db: AppDb,
  category?: string
): Promise<MediaPostDto[]> {
  const rows = await db
    .select()
    .from(mediaPosts)
    .orderBy(desc(mediaPosts.createdAt))
    .limit(100);
  const filtered =
    category && category !== "ALL"
      ? rows.filter((r) => r.category === category)
      : rows;
  return filtered.map(toMediaDto);
}

export async function incrementMediaPostView(
  db: AppDb,
  postId: string
): Promise<void> {
  await db
    .update(mediaPosts)
    .set({ views: sql`${mediaPosts.views} + 1` })
    .where(eq(mediaPosts.id, postId));
}

export async function getMediaBySlug(
  db: AppDb,
  slug: string,
  incrementView = true
): Promise<MediaPostDto | null> {
  const rows = await db
    .select()
    .from(mediaPosts)
    .where(eq(mediaPosts.slug, slug))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  if (incrementView) {
    await incrementMediaPostView(db, row.id);
    return toMediaDto({ ...row, views: row.views + 1 });
  }
  return toMediaDto(row);
}

export async function createAdminMediaPost(
  db: AppDb,
  input: MediaCreateInput
): Promise<MediaPostDto> {
  const id = randomUUID();
  const slug = slugify(input.title);
  const now = new Date();

  await db.insert(mediaPosts).values({
    id,
    slug,
    title: input.title,
    category: input.category,
    characterKey: input.characterKey ?? null,
    description: input.description,
    externalLink: input.externalLink,
    isAuto: false,
    assetsJson: JSON.stringify(input.assets),
    views: 0,
    createdAt: now,
  });

  await recordAuditLog(db, {
    category: "Media",
    actor: "Admin",
    summary: `Admin menerbitkan berita [${input.category}]: ${input.title}.`,
  });

  const created = await getMediaBySlug(db, slug, false);
  if (!created) {
    throw new ServiceError(500, "MEDIA_CREATE_FAILED", "Gagal membuat media.");
  }
  return created;
}

export async function deleteAdminMediaPost(
  db: AppDb,
  id: string
): Promise<void> {
  const rows = await db
    .select({ id: mediaPosts.id, title: mediaPosts.title })
    .from(mediaPosts)
    .where(eq(mediaPosts.id, id))
    .limit(1);
  if (!rows[0]) {
    throw new ServiceError(
      404,
      "NOT_FOUND",
      "Postingan media tidak ditemukan."
    );
  }
  await db.delete(mediaPosts).where(eq(mediaPosts.id, id));
  await recordAuditLog(db, {
    category: "Media",
    actor: "Admin",
    summary: `Admin menghapus berita: ${rows[0].title}.`,
  });
}

export function buildTikTokCaption(
  post: MediaPostDto,
  siteUrl: string
): string {
  const cleanSite = siteUrl.replace(/\/+$/, "");
  const link = `${cleanSite}/media/${post.slug}`;
  return [
    `🚨 [${post.category}] ${post.title}`,
    "",
    post.description,
    "",
    `🔗 Detail resmi: ${link}`,
    "#transfermarktflashpeak #flashpeak #leozeogaming #herewego #flashpeakindonesia",
  ].join("\n");
}
