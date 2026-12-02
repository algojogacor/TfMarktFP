import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

export type AppDb = LibSQLDatabase<typeof schema>;

export function createAppDb(
  url: string,
  authToken?: string
): { readonly db: AppDb; readonly client: Client } {
  const trimmedUrl = url.trim();
  if (!trimmedUrl) {
    throw new Error("TURSO_DATABASE_URL tidak boleh kosong.");
  }
  const client = createClient({
    url: trimmedUrl,
    authToken: authToken && authToken.trim().length > 0 ? authToken : undefined,
  });
  return { db: drizzle(client, { schema }), client };
}

let cachedSingleton: { readonly db: AppDb; readonly client: Client } | null =
  null;

export function getDb(): AppDb {
  if (!cachedSingleton) {
    const url = process.env.TURSO_DATABASE_URL ?? "file:./local.db";
    const token = process.env.TURSO_AUTH_TOKEN;
    cachedSingleton = createAppDb(url, token);
  }
  return cachedSingleton.db;
}

export function getLibSqlClient(): Client {
  if (!cachedSingleton) {
    getDb();
  }
  if (!cachedSingleton) {
    throw new Error("Database client belum terinisialisasi.");
  }
  return cachedSingleton.client;
}
