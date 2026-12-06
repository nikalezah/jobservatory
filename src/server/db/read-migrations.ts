import { join } from "node:path";
import { readMigrationFiles } from "drizzle-orm/migrator";

export function readMigrations() {
  const folder = join(import.meta.dir, "../../../drizzle");
  return readMigrationFiles({ migrationsFolder: folder }).map((migration) => ({
    sql: migration.sql.join("--> statement-breakpoint"),
    timestamp: migration.folderMillis,
    name: migration.name,
  }));
}
