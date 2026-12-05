import { sql } from "drizzle-orm";
import { Elysia } from "elysia";
import type { Db } from "./db/client";

export function createApp(db: Db) {
  return new Elysia({ prefix: "/api" }).get("/health", () => {
    db.run(sql`select 1`);
    return { status: "ok" as const };
  });
}

export type App = ReturnType<typeof createApp>;
