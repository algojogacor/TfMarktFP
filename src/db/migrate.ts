import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import type { AppDb } from "./client";

export async function runMigrations(db: AppDb): Promise<void> {
  const migrationsFolder = path.join(process.cwd(), "src", "db", "migrations");
  await migrate(db, { migrationsFolder });
}
