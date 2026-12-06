import { asc, eq } from "drizzle-orm";
import type { SourceInput } from "../shared/schemas";
import type { Db } from "./db/client";
import { sources } from "./db/schema";

export function listSources(db: Db) {
  return db.select().from(sources).orderBy(asc(sources.name)).all();
}

export function getSource(db: Db, id: number) {
  return db.select().from(sources).where(eq(sources.id, id)).get();
}

export function listEnabledSources(db: Db) {
  return db
    .select()
    .from(sources)
    .where(eq(sources.enabled, true))
    .orderBy(asc(sources.name))
    .all();
}

export function createSource(db: Db, input: SourceInput) {
  const now = Date.now();
  return db
    .insert(sources)
    .values({ ...input, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export function updateSource(db: Db, id: number, input: SourceInput) {
  return db
    .update(sources)
    .set({ ...input, updatedAt: Date.now() })
    .where(eq(sources.id, id))
    .returning()
    .get();
}

export function deleteSource(db: Db, id: number) {
  return db.delete(sources).where(eq(sources.id, id)).returning().get();
}
