import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const clubs = sqliteTable("clubs", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  nameLower: text("name_lower").notNull().unique(),
  tag: text("tag").notNull(),
  manager: text("manager").notNull(),
  contact: text("contact"),
  city: text("city"),
  description: text("description"),
  logoUrl: text("logo_url"),
  logoPublicId: text("logo_public_id"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export type ClubRow = typeof clubs.$inferSelect;
export type NewClubRow = typeof clubs.$inferInsert;
