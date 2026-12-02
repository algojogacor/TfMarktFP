import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const tournaments = sqliteTable("tournaments", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  format: text("format").notNull(), // liga | cup | rrko
  status: text("status").notNull().default("Pendaftaran"),
  maxTeams: integer("max_teams").notNull().default(16),
  description: text("description"),
  organizerName: text("organizer_name"),
  bannerUrl: text("banner_url"),
  bannerPublicId: text("banner_public_id"),
  prizePool: text("prize_pool"),
  entryFee: text("entry_fee"),
  contactWhatsapp: text("contact_whatsapp"),
  groupSize: integer("group_size").notNull().default(4),
  doubleLeg: integer("double_leg", { mode: "boolean" })
    .notNull()
    .default(false),
  thirdPlaceMatch: integer("third_place_match", { mode: "boolean" })
    .notNull()
    .default(true),
  committeeCodeHash: text("committee_code_hash").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const tournamentTeams = sqliteTable(
  "tournament_teams",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    nameLower: text("name_lower").notNull(),
    managerName: text("manager_name"),
    contact: text("contact"),
    logoUrl: text("logo_url"),
    groupName: text("group_name"), // Grup A .. Grup Y | null
    verified: integer("verified", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("trn_teams_unique_name_idx").on(
      table.tournamentId,
      table.nameLower
    ),
  ]
);

export const tournamentPlayers = sqliteTable(
  "tournament_players",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    teamId: text("team_id")
      .notNull()
      .references(() => tournamentTeams.id, { onDelete: "cascade" }),
    nick: text("nick").notNull(),
    position: text("position").notNull().default("ST"),
    photoUrl: text("photo_url"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("trn_players_team_idx").on(table.teamId)]
);

export const tournamentMatches = sqliteTable(
  "tournament_matches",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    roundOrder: integer("round_order").notNull().default(1),
    roundName: text("round_name").notNull(),
    stage: text("stage").notNull().default("group"), // league | group | knockout | third_place | final
    matchday: integer("matchday").notNull().default(1),
    homeTeam: text("home_team").notNull(),
    awayTeam: text("away_team").notNull(),
    homeGoals: integer("home_goals").notNull().default(0),
    awayGoals: integer("away_goals").notNull().default(0),
    penaltiesWinner: text("penalties_winner"),
    isBye: integer("is_bye", { mode: "boolean" }).notNull().default(false),
    status: text("status").notNull().default("Jadwal"),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    index("trn_matches_trn_round_idx").on(table.tournamentId, table.roundOrder),
  ]
);

export const tournamentPlayerStats = sqliteTable(
  "tournament_player_stats",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    matchId: text("match_id").references(() => tournamentMatches.id, {
      onDelete: "set null",
    }),
    playerNick: text("player_nick").notNull(),
    teamName: text("team_name").notNull(),
    goals: integer("goals").notNull().default(0),
    assists: integer("assists").notNull().default(0),
    saves: integer("saves").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("trn_stats_trn_idx").on(table.tournamentId)]
);

export const tournamentVotes = sqliteTable(
  "tournament_votes",
  {
    id: text("id").primaryKey(),
    tournamentId: text("tournament_id")
      .notNull()
      .references(() => tournaments.id, { onDelete: "cascade" }),
    playerNick: text("player_nick").notNull(),
    teamName: text("team_name").notNull(),
    voterHash: text("voter_hash").notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("trn_votes_one_per_voter_idx").on(
      table.tournamentId,
      table.voterHash
    ),
  ]
);
