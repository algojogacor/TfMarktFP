import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createAppDb, type AppDb } from "./client";
import { runMigrations } from "./migrate";

export async function createTestDb(): Promise<{
  readonly db: AppDb;
  readonly close: () => void;
}> {
  const filePath = path.join(os.tmpdir(), `tfp-test-${randomUUID()}.db`);
  const { db, client } = createAppDb(`file:${filePath}`);
  await client.execute("PRAGMA foreign_keys = ON;");
  await runMigrations(db);
  return {
    db,
    close: () => {
      client.close();
      for (const suffix of ["", "-wal", "-shm", "-journal"]) {
        const target = `${filePath}${suffix}`;
        try {
          if (fs.existsSync(target)) {
            fs.rmSync(target, { force: true, maxRetries: 5, retryDelay: 30 });
          }
        } catch {
          // Windows may hold libSQL file handle briefly after close()
        }
      }
    },
  };
}
