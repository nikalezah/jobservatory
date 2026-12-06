import { desc, eq, sql } from "drizzle-orm";
import type { Db } from "./db/client";
import { agentRuns, sources } from "./db/schema";
import { getSearchProfile } from "./search-profile";
import { listEnabledSources } from "./sources";
import { normalizeUrl } from "./url";
import { insertVacancy, type NewVacancy } from "./vacancies";

export function startRun(db: Db) {
  const run = db
    .insert(agentRuns)
    .values({ startedAt: Date.now(), errors: [] })
    .returning()
    .get();
  return {
    runId: run.id,
    criteria: getSearchProfile(db).criteria,
    sources: listEnabledSources(db).map((source) => ({
      id: source.id,
      name: source.name,
      url: source.url,
      instructions: source.instructions,
      requiresLogin: source.requiresLogin,
    })),
  };
}

export function getRun(db: Db, id: number) {
  return db.select().from(agentRuns).where(eq(agentRuns.id, id)).get();
}

export function saveRunVacancies(db: Db, runId: number, items: NewVacancy[]) {
  const knownSourceIds = new Set(
    db
      .select({ id: sources.id })
      .from(sources)
      .all()
      .map((source) => source.id),
  );

  return db.transaction((tx) => {
    const saved: { id: number; url: string }[] = [];
    const skipped: { url: string; reason: string }[] = [];

    for (const item of items) {
      if (item.sourceId !== undefined && !knownSourceIds.has(item.sourceId)) {
        skipped.push({
          url: item.url,
          reason: `unknown sourceId ${item.sourceId}`,
        });
        continue;
      }
      const row = insertVacancy(tx, item, { addedBy: "agent", runId });
      if (row) saved.push({ id: row.id, url: row.url });
      else
        skipped.push({ url: normalizeUrl(item.url), reason: "already saved" });
    }

    tx.update(agentRuns)
      .set({
        savedCount: sql`${agentRuns.savedCount} + ${saved.length}`,
        skippedCount: sql`${agentRuns.skippedCount} + ${skipped.length}`,
      })
      .where(eq(agentRuns.id, runId))
      .run();

    return { saved, skipped };
  });
}

export function finishRun(
  db: Db,
  runId: number,
  report: { summary: string; errors: string[] },
) {
  return db
    .update(agentRuns)
    .set({
      finishedAt: Date.now(),
      summary: report.summary,
      errors: report.errors,
    })
    .where(eq(agentRuns.id, runId))
    .returning()
    .get();
}

export function listRuns(db: Db, limit = 100) {
  return db
    .select()
    .from(agentRuns)
    .orderBy(desc(agentRuns.startedAt), desc(agentRuns.id))
    .limit(limit)
    .all();
}
