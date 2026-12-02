import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { players } from "./players";

export const transfers = sqliteTable(
  "transfers",
  {
    id: text("id").primaryKey(),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    playerNick: text("player_nick").notNull(),
    fromClubName: text("from_club_name").notNull(),
    toClubName: text("to_club_name").notNull(),
    isFreeAgent: integer("is_free_agent", { mode: "boolean" })
      .notNull()
      .default(false),
    transferValue: integer("transfer_value").notNull(),
    totalPaid: integer("total_paid").notNull(),
    playerShare: integer("player_share").notNull(),
    managementShare: integer("management_share").notNull(),
    adminShare: integer("admin_share").notNull(),
    note: text("note"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("transfers_player_idx").on(table.playerId),
    index("transfers_created_idx").on(table.createdAt),
  ]
);

export type TransferRow = typeof transfers.$inferSelect;
export type NewTransferRow = typeof transfers.$inferInsert;
