import type { SearchProfileInput } from "../shared/schemas";
import type { Db } from "./db/client";
import { searchProfile } from "./db/schema";

export function getSearchProfile(db: Db) {
  const row = db.select().from(searchProfile).get();
  return { criteria: row?.criteria ?? "", updatedAt: row?.updatedAt ?? null };
}

export function saveSearchProfile(db: Db, input: SearchProfileInput) {
  const values = { id: 1, criteria: input.criteria, updatedAt: Date.now() };
  db.insert(searchProfile)
    .values(values)
    .onConflictDoUpdate({ target: searchProfile.id, set: values })
    .run();
  return getSearchProfile(db);
}
