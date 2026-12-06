import {
  and,
  count,
  desc,
  eq,
  getColumns,
  inArray,
  type SQL,
} from "drizzle-orm";
import type {
  VacancyInput,
  VacancyOrigin,
  VacancyStatus,
} from "../shared/schemas";
import type { Db } from "./db/client";
import { sources, vacancies } from "./db/schema";
import { normalizeUrl } from "./url";

export type VacancyFilter = { status?: VacancyStatus; sourceId?: number };

export type NewVacancy = VacancyInput & {
  sourceId?: number;
  agentNote?: string;
};

function filterCondition(filter: VacancyFilter) {
  const conditions: SQL[] = [];
  if (filter.status) conditions.push(eq(vacancies.status, filter.status));
  if (filter.sourceId) conditions.push(eq(vacancies.sourceId, filter.sourceId));
  return and(...conditions);
}

function selectVacancies(db: Db) {
  return db
    .select({ ...getColumns(vacancies), sourceName: sources.name })
    .from(vacancies)
    .leftJoin(sources, eq(vacancies.sourceId, sources.id));
}

export function listVacancies(
  db: Db,
  filter: VacancyFilter = {},
  page?: { limit: number; offset: number },
) {
  const query = selectVacancies(db)
    .where(filterCondition(filter))
    .orderBy(desc(vacancies.createdAt), desc(vacancies.id))
    .$dynamic();
  return (page ? query.limit(page.limit).offset(page.offset) : query).all();
}

export function countVacancies(db: Db, filter: VacancyFilter = {}) {
  const row = db
    .select({ total: count() })
    .from(vacancies)
    .where(filterCondition(filter))
    .get();
  return row?.total ?? 0;
}

export function getVacancy(db: Db, id: number) {
  return selectVacancies(db).where(eq(vacancies.id, id)).get();
}

export function findVacanciesByUrls(db: Db, normalizedUrls: string[]) {
  if (normalizedUrls.length === 0) return [];
  return db
    .select({ url: vacancies.url, status: vacancies.status })
    .from(vacancies)
    .where(inArray(vacancies.url, normalizedUrls))
    .all();
}

export function insertVacancy(
  db: Pick<Db, "insert">,
  input: NewVacancy,
  origin: { addedBy: VacancyOrigin; runId?: number },
) {
  const now = Date.now();
  return db
    .insert(vacancies)
    .values({
      url: normalizeUrl(input.url),
      title: input.title,
      company: input.company || null,
      location: input.location || null,
      salary: input.salary || null,
      description: input.description || null,
      agentNote: input.agentNote || null,
      sourceId: input.sourceId ?? null,
      runId: origin.runId ?? null,
      addedBy: origin.addedBy,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({ target: vacancies.url })
    .returning()
    .get();
}

export function setVacancyStatus(db: Db, id: number, status: VacancyStatus) {
  return db
    .update(vacancies)
    .set({ status, updatedAt: Date.now() })
    .where(eq(vacancies.id, id))
    .returning()
    .get();
}
