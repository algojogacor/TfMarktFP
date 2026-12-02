ALTER TABLE `tournament_matches` ADD `stage` text DEFAULT 'group' NOT NULL;--> statement-breakpoint
ALTER TABLE `tournament_matches` ADD `matchday` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `tournament_teams` ADD `verified` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `organizer_name` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `banner_url` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `banner_public_id` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `prize_pool` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `entry_fee` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `contact_whatsapp` text;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `group_size` integer DEFAULT 4 NOT NULL;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `double_leg` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `tournaments` ADD `third_place_match` integer DEFAULT true NOT NULL;