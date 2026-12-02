import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const pageViews = sqliteTable("page_views", {
  pageKey: text("page_key").primaryKey(),
  views: integer("views").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    category: text("category").notNull(), // Player | Transfer | Club | Media | Sparring | Tournament | Admin
    actor: text("actor").notNull(),
    summary: text("summary").notNull(),
    metaJson: text("meta_json"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("audit_logs_created_idx").on(table.createdAt),
    index("audit_logs_category_idx").on(table.category),
  ]
);

export type AuditLogRow = typeof auditLogs.$inferSelect;
