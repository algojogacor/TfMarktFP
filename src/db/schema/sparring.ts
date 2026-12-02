import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const sparringListings = sqliteTable(
  "sparring_listings",
  {
    id: text("id").primaryKey(),
    clubName: text("club_name").notNull(),
    coach: text("coach"),
    captainName: text("captain_name").notNull(),
    contact1: text("contact_1").notNull(),
    contact2: text("contact_2"),
    preferredDate: text("preferred_date"),
    preferredTime: text("preferred_time").notNull().default("Fleksibel"),
    format: text("format").notNull().default("5v5"),
    mode: text("mode").notNull().default("Online / Room FP"),
    lineupText: text("lineup_text"),
    staffText: text("staff_text"),
    notes: text("notes"),
    status: text("status").notNull().default("Buka"),
    logoUrl: text("logo_url"),
    logoPublicId: text("logo_public_id"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("sparring_status_idx").on(table.status),
    index("sparring_created_idx").on(table.createdAt),
  ]
);

export type SparringRow = typeof sparringListings.$inferSelect;
export type NewSparringRow = typeof sparringListings.$inferInsert;
