import { createAppDb, type AppDb } from "./client";
import { runMigrations } from "./migrate";

export async function createTestDb(): Promise<{
  readonly db: AppDb;
  readonly close: () => void;
}> {
  const { db, client } = createAppDb(":memory:");
  await client.execute("PRAGMA foreign_keys = ON;");
  await runMigrations(db);
  return {
    db,
    close: () => {
      client.close();
    },
  };
}
