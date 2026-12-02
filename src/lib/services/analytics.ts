import { randomUUID } from "node:crypto";
import { desc, sql } from "drizzle-orm";
import type { AppDb } from "@/db/client";
import { auditLogs, pageViews } from "@/db/schema";

export type AuditCategory =
  | "Player"
  | "Transfer"
  | "Club"
  | "Media"
  | "Sparring"
  | "Tournament"
  | "Admin";

export async function recordAuditLog(
  db: AppDb,
  entry: {
    readonly category: AuditCategory;
    readonly actor: string;
    readonly summary: string;
    readonly meta?: Record<string, unknown>;
  }
): Promise<void> {
  await db.insert(auditLogs).values({
    id: randomUUID(),
    category: entry.category,
    actor: entry.actor,
    summary: entry.summary,
    metaJson: entry.meta ? JSON.stringify(entry.meta) : null,
    createdAt: new Date(),
  });
}

export async function listRecentAuditLogs(db: AppDb, limit = 50) {
  const safeLimit = Math.min(Math.max(1, limit), 200);
  return db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(safeLimit);
}

export async function incrementPageView(
  db: AppDb,
  pageKey: string
): Promise<number> {
  const normalized = pageKey.trim().toLowerCase().slice(0, 64) || "home";
  const now = new Date();
  const rows = await db
    .insert(pageViews)
    .values({ pageKey: normalized, views: 1, updatedAt: now })
    .onConflictDoUpdate({
      target: pageViews.pageKey,
      set: {
        views: sql`${pageViews.views} + 1`,
        updatedAt: now,
      },
    })
    .returning({ views: pageViews.views });
  return rows[0]?.views ?? 1;
}

export async function getPageViewCount(
  db: AppDb,
  pageKey: string
): Promise<number> {
  const normalized = pageKey.trim().toLowerCase().slice(0, 64) || "home";
  const rows = await db
    .select({ views: pageViews.views })
    .from(pageViews)
    .where(sql`${pageViews.pageKey} = ${normalized}`)
    .limit(1);
  return rows[0]?.views ?? 0;
}

export async function getViewAnalytics(db: AppDb): Promise<{
  readonly totalViews: number;
  readonly byPage: ReadonlyArray<{
    readonly pageKey: string;
    readonly views: number;
  }>;
}> {
  const rows = await db
    .select({ pageKey: pageViews.pageKey, views: pageViews.views })
    .from(pageViews)
    .orderBy(desc(pageViews.views));
  const totalViews = rows.reduce((sum, row) => sum + row.views, 0);
  return { totalViews, byPage: rows };
}
