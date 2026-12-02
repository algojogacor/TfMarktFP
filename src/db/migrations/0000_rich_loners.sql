CREATE TABLE `clubs` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`name_lower` text NOT NULL,
	`tag` text NOT NULL,
	`manager` text NOT NULL,
	`contact` text,
	`city` text,
	`description` text,
	`logo_url` text,
	`logo_public_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `clubs_name_unique` ON `clubs` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `clubs_name_lower_unique` ON `clubs` (`name_lower`);--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`nick` text NOT NULL,
	`nick_lower` text NOT NULL,
	`position` text NOT NULL,
	`club_id` text,
	`is_free_agent` integer DEFAULT false NOT NULL,
	`character_key` text NOT NULL,
	`rating` real NOT NULL,
	`stars_wc` integer DEFAULT 25 NOT NULL,
	`mvp_count` integer DEFAULT 0 NOT NULL,
	`match_ranked` integer DEFAULT 0 NOT NULL,
	`total_match` integer DEFAULT 0 NOT NULL,
	`trophy_count` integer DEFAULT 0 NOT NULL,
	`rank_rating` text,
	`juara` integer DEFAULT 0 NOT NULL,
	`runner_up` integer DEFAULT 0 NOT NULL,
	`peringkat_3` integer DEFAULT 0 NOT NULL,
	`besar_4` integer DEFAULT 0 NOT NULL,
	`besar_8` integer DEFAULT 0 NOT NULL,
	`besar_16` integer DEFAULT 0 NOT NULL,
	`achievement_text` text,
	`tournament_stats` text,
	`transfer_status` text DEFAULT 'Siap Ditransfer' NOT NULL,
	`tiktok` text,
	`instagram` text,
	`player_contact` text,
	`manager_contact` text,
	`avatar_url` text,
	`avatar_public_id` text,
	`verified` integer DEFAULT false NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`club_id`) REFERENCES `clubs`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_uid_unique` ON `players` (`uid`);--> statement-breakpoint
CREATE UNIQUE INDEX `players_nick_lower_unique` ON `players` (`nick_lower`);--> statement-breakpoint
CREATE INDEX `players_club_idx` ON `players` (`club_id`);--> statement-breakpoint
CREATE INDEX `players_verified_active_idx` ON `players` (`verified`,`active`);--> statement-breakpoint
CREATE TABLE `transfers` (
	`id` text PRIMARY KEY NOT NULL,
	`player_id` text NOT NULL,
	`player_nick` text NOT NULL,
	`from_club_name` text NOT NULL,
	`to_club_name` text NOT NULL,
	`is_free_agent` integer DEFAULT false NOT NULL,
	`transfer_value` integer NOT NULL,
	`total_paid` integer NOT NULL,
	`player_share` integer NOT NULL,
	`management_share` integer NOT NULL,
	`admin_share` integer NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `transfers_player_idx` ON `transfers` (`player_id`);--> statement-breakpoint
CREATE INDEX `transfers_created_idx` ON `transfers` (`created_at`);--> statement-breakpoint
CREATE TABLE `media_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`character_key` text,
	`description` text NOT NULL,
	`external_link` text,
	`is_auto` integer DEFAULT false NOT NULL,
	`assets_json` text DEFAULT '[]' NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_posts_slug_unique` ON `media_posts` (`slug`);--> statement-breakpoint
CREATE INDEX `media_posts_category_idx` ON `media_posts` (`category`);--> statement-breakpoint
CREATE INDEX `media_posts_created_idx` ON `media_posts` (`created_at`);--> statement-breakpoint
CREATE TABLE `sparring_listings` (
	`id` text PRIMARY KEY NOT NULL,
	`club_name` text NOT NULL,
	`coach` text,
	`captain_name` text NOT NULL,
	`contact_1` text NOT NULL,
	`contact_2` text,
	`preferred_date` text,
	`preferred_time` text DEFAULT 'Fleksibel' NOT NULL,
	`format` text DEFAULT '5v5' NOT NULL,
	`mode` text DEFAULT 'Online / Room FP' NOT NULL,
	`lineup_text` text,
	`staff_text` text,
	`notes` text,
	`status` text DEFAULT 'Buka' NOT NULL,
	`logo_url` text,
	`logo_public_id` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sparring_status_idx` ON `sparring_listings` (`status`);--> statement-breakpoint
CREATE INDEX `sparring_created_idx` ON `sparring_listings` (`created_at`);--> statement-breakpoint
CREATE TABLE `tournament_matches` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`round_order` integer DEFAULT 1 NOT NULL,
	`round_name` text NOT NULL,
	`home_team` text NOT NULL,
	`away_team` text NOT NULL,
	`home_goals` integer DEFAULT 0 NOT NULL,
	`away_goals` integer DEFAULT 0 NOT NULL,
	`penalties_winner` text,
	`is_bye` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'Jadwal' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `trn_matches_trn_round_idx` ON `tournament_matches` (`tournament_id`,`round_order`);--> statement-breakpoint
CREATE TABLE `tournament_player_stats` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`match_id` text,
	`player_nick` text NOT NULL,
	`team_name` text NOT NULL,
	`goals` integer DEFAULT 0 NOT NULL,
	`assists` integer DEFAULT 0 NOT NULL,
	`saves` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`match_id`) REFERENCES `tournament_matches`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `trn_stats_trn_idx` ON `tournament_player_stats` (`tournament_id`);--> statement-breakpoint
CREATE TABLE `tournament_players` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`team_id` text NOT NULL,
	`nick` text NOT NULL,
	`position` text DEFAULT 'ST' NOT NULL,
	`photo_url` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`team_id`) REFERENCES `tournament_teams`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `trn_players_team_idx` ON `tournament_players` (`team_id`);--> statement-breakpoint
CREATE TABLE `tournament_teams` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`name` text NOT NULL,
	`name_lower` text NOT NULL,
	`manager_name` text,
	`contact` text,
	`logo_url` text,
	`group_name` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trn_teams_unique_name_idx` ON `tournament_teams` (`tournament_id`,`name_lower`);--> statement-breakpoint
CREATE TABLE `tournament_votes` (
	`id` text PRIMARY KEY NOT NULL,
	`tournament_id` text NOT NULL,
	`player_nick` text NOT NULL,
	`team_name` text NOT NULL,
	`voter_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`tournament_id`) REFERENCES `tournaments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trn_votes_one_per_voter_idx` ON `tournament_votes` (`tournament_id`,`voter_hash`);--> statement-breakpoint
CREATE TABLE `tournaments` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`format` text NOT NULL,
	`status` text DEFAULT 'Pendaftaran' NOT NULL,
	`max_teams` integer DEFAULT 16 NOT NULL,
	`description` text,
	`committee_code_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `app_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value_json` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`category` text NOT NULL,
	`actor` text NOT NULL,
	`summary` text NOT NULL,
	`meta_json` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_logs_created_idx` ON `audit_logs` (`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_category_idx` ON `audit_logs` (`category`);--> statement-breakpoint
CREATE TABLE `page_views` (
	`page_key` text PRIMARY KEY NOT NULL,
	`views` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
