import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { clubs } from "./clubs";

export const players = sqliteTable(
  "players",
  {
    id: text("id").primaryKey(),
    uid: text("uid").notNull().unique(),
    nick: text("nick").notNull(),
    nickLower: text("nick_lower").notNull().unique(),
    position: text("position").notNull(),
    clubId: text("club_id").references(() => clubs.id, {
      onDelete: "set null",
    }),
    isFreeAgent: integer("is_free_agent", { mode: "boolean" })
      .notNull()
      .default(false),
    characterKey: text("character_key").notNull(),
    rating: real("rating").notNull(),
    starsWc: integer("stars_wc").notNull().default(25),
    mvpCount: integer("mvp_count").notNull().default(0),
    matchRanked: integer("match_ranked").notNull().default(0),
    totalMatch: integer("total_match").notNull().default(0),
    trophyCount: integer("trophy_count").notNull().default(0),
    rankRating: text("rank_rating"),
    juara: integer("juara").notNull().default(0),
    runnerUp: integer("runner_up").notNull().default(0),
    peringkat3: integer("peringkat_3").notNull().default(0),
    besar4: integer("besar_4").notNull().default(0),
    besar8: integer("besar_8").notNull().default(0),
    besar16: integer("besar_16").notNull().default(0),
    achievementText: text("achievement_text"),
    tournamentStats: text("tournament_stats"),
    transferStatus: text("transfer_status")
      .notNull()
      .default("Siap Ditransfer"),
    tiktok: text("tiktok"),
    instagram: text("instagram"),
    playerContact: text("player_contact"),
    managerContact: text("manager_contact"),
    avatarUrl: text("avatar_url"),
    avatarPublicId: text("avatar_public_id"),
    verified: integer("verified", { mode: "boolean" }).notNull().default(false),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("players_club_idx").on(table.clubId),
    index("players_verified_active_idx").on(table.verified, table.active),
  ]
);

export type PlayerRow = typeof players.$inferSelect;
export type NewPlayerRow = typeof players.$inferInsert;
