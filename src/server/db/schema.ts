import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { vacancyOrigins, vacancyStatuses } from "../../shared/schemas";

export const sources = sqliteTable("sources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  url: text("url").notNull(),
  instructions: text("instructions").notNull().default(""),
  requiresLogin: integer("requires_login", { mode: "boolean" })
    .notNull()
    .default(false),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const searchProfile = sqliteTable(
  "search_profile",
  {
    id: integer("id").primaryKey(),
    criteria: text("criteria").notNull().default(""),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [check("search_profile_single_row", sql`${table.id} = 1`)],
);

export const agentRuns = sqliteTable("agent_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startedAt: integer("started_at").notNull(),
  finishedAt: integer("finished_at"),
  summary: text("summary"),
  errors: text("errors", { mode: "json" }).$type<string[]>().notNull(),
  savedCount: integer("saved_count").notNull().default(0),
  skippedCount: integer("skipped_count").notNull().default(0),
});

export const vacancies = sqliteTable(
  "vacancies",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    url: text("url").notNull().unique(),
    title: text("title").notNull(),
    company: text("company"),
    location: text("location"),
    salary: text("salary"),
    description: text("description"),
    agentNote: text("agent_note"),
    status: text("status", { enum: vacancyStatuses }).notNull().default("new"),
    addedBy: text("added_by", { enum: vacancyOrigins }).notNull(),
    sourceId: integer("source_id").references(() => sources.id, {
      onDelete: "set null",
    }),
    runId: integer("run_id").references(() => agentRuns.id, {
      onDelete: "set null",
    }),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("vacancies_status_idx").on(table.status),
    index("vacancies_source_idx").on(table.sourceId),
    index("vacancies_run_idx").on(table.runId),
  ],
);

export type Source = typeof sources.$inferSelect;
export type AgentRun = typeof agentRuns.$inferSelect;
export type Vacancy = typeof vacancies.$inferSelect;
