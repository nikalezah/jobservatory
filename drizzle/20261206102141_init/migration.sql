CREATE TABLE `agent_runs` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`started_at` integer NOT NULL,
	`finished_at` integer,
	`summary` text,
	`errors` text NOT NULL,
	`saved_count` integer DEFAULT 0 NOT NULL,
	`skipped_count` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `search_profile` (
	`id` integer PRIMARY KEY,
	`criteria` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "search_profile_single_row" CHECK("id" = 1)
);
--> statement-breakpoint
CREATE TABLE `sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`url` text NOT NULL,
	`instructions` text DEFAULT '' NOT NULL,
	`requires_login` integer DEFAULT false NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `vacancies` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`url` text NOT NULL UNIQUE,
	`title` text NOT NULL,
	`company` text,
	`location` text,
	`salary` text,
	`description` text,
	`agent_note` text,
	`status` text DEFAULT 'new' NOT NULL,
	`added_by` text NOT NULL,
	`source_id` integer,
	`run_id` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT `fk_vacancies_source_id_sources_id_fk` FOREIGN KEY (`source_id`) REFERENCES `sources`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_vacancies_run_id_agent_runs_id_fk` FOREIGN KEY (`run_id`) REFERENCES `agent_runs`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE INDEX `vacancies_status_idx` ON `vacancies` (`status`);--> statement-breakpoint
CREATE INDEX `vacancies_source_idx` ON `vacancies` (`source_id`);--> statement-breakpoint
CREATE INDEX `vacancies_run_idx` ON `vacancies` (`run_id`);