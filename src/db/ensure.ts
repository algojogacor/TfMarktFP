import type { AppDb } from "./client";
import { getDb } from "./client";
import { runMigrations } from "./migrate";

let migrationPromise: Promise<void> | null = null;

export function isRemoteLibSqlUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase();
  return (
    normalized.startsWith("libsql://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("http://")
  );
}

export async function getReadyDb(): Promise<AppDb> {
  const db = getDb();
  const configuredUrl = process.env.TURSO_DATABASE_URL ?? "file:./local.db";
  // Remote Turso Cloud schemas are migrated out-of-band via `npm run db:migrate`.
  // Skipping runtime migrator checks removes 2-3 SQL round trips per serverless cold start.
  if (isRemoteLibSqlUrl(configuredUrl)) {
    return db;
  }
  if (!migrationPromise) {
    migrationPromise = runMigrations(db).catch((err) => {
      migrationPromise = null;
      throw err;
    });
  }
  await migrationPromise;
  return db;
}
