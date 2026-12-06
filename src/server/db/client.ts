import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { readMigrations } from "./read-migrations" with { type: "macro" };

// A macro so the SQL is inlined at build time: the single executable has no drizzle/ folder to read.
const migrations = readMigrations();

export function openDb(path: string) {
  const sqlite = new Database(path, { create: true, strict: true });
  sqlite.run("PRAGMA journal_mode = WAL");
  sqlite.run("PRAGMA foreign_keys = ON");
  const db = drizzle({ client: sqlite });
  migrate(db, migrations);
  return db;
}

export type Db = ReturnType<typeof openDb>;
