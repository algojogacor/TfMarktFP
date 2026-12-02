import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const mediaPosts = sqliteTable(
  "media_posts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    characterKey: text("character_key"),
    description: text("description").notNull(),
    externalLink: text("external_link"),
    isAuto: integer("is_auto", { mode: "boolean" }).notNull().default(false),
    assetsJson: text("assets_json").notNull().default("[]"),
    views: integer("views").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("media_posts_category_idx").on(table.category),
    index("media_posts_created_idx").on(table.createdAt),
  ]
);

export type MediaPostRow = typeof mediaPosts.$inferSelect;
export type NewMediaPostRow = typeof mediaPosts.$inferInsert;
