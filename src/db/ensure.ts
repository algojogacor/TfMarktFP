import type { AppDb } from "./client";
import { getDb } from "./client";
import { runMigrations } from "./migrate";

let migrationPromise: Promise<void> | null = null;

export async function getReadyDb(): Promise<AppDb> {
  const db = getDb();
  if (!migrationPromise) {
    migrationPromise = runMigrations(db).catch((err) => {
      migrationPromise = null;
      throw err;
    });
  }
  await migrationPromise;
  return db;
}
