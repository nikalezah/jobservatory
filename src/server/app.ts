import { sql } from "drizzle-orm";
import { Elysia } from "elysia";
import { z } from "zod";
import {
  searchProfileInputSchema,
  sourceInputSchema,
  vacancyInputSchema,
  vacancyStatusSchema,
  vacancyUpdateSchema,
} from "../shared/schemas";
import { listRuns } from "./agent-runs";
import type { Db } from "./db/client";
import { getSearchProfile, saveSearchProfile } from "./search-profile";
import {
  createSource,
  deleteSource,
  listSources,
  updateSource,
} from "./sources";
import { insertVacancy, listVacancies, setVacancyStatus } from "./vacancies";

const idParams = z.object({ id: z.coerce.number().int().positive() });

export function createApp(db: Db) {
  return new Elysia({ prefix: "/api" })
    .get("/health", () => {
      db.run(sql`select 1`);
      return { status: "ok" as const };
    })
    .get("/sources", () => listSources(db))
    .post("/sources", { body: sourceInputSchema }, ({ body }) =>
      createSource(db, body),
    )
    .put(
      "/sources/:id",
      { params: idParams, body: sourceInputSchema },
      ({ params, body, status }) =>
        updateSource(db, params.id, body) ??
        status(404, { message: "Source not found" }),
    )
    .delete(
      "/sources/:id",
      { params: idParams },
      ({ params, status }) =>
        deleteSource(db, params.id) ??
        status(404, { message: "Source not found" }),
    )
    .get("/search-profile", () => getSearchProfile(db))
    .put("/search-profile", { body: searchProfileInputSchema }, ({ body }) =>
      saveSearchProfile(db, body),
    )
    .get(
      "/vacancies",
      {
        query: z.object({
          status: vacancyStatusSchema.optional(),
          sourceId: z.coerce.number().int().positive().optional(),
        }),
      },
      ({ query }) => listVacancies(db, query),
    )
    .post("/vacancies", { body: vacancyInputSchema }, ({ body, status }) => {
      const vacancy = insertVacancy(db, body, { addedBy: "owner" });
      return vacancy
        ? status(201, vacancy)
        : status(409, { message: "A vacancy with this URL already exists" });
    })
    .patch(
      "/vacancies/:id",
      { params: idParams, body: vacancyUpdateSchema },
      ({ params, body, status }) =>
        setVacancyStatus(db, params.id, body.status) ??
        status(404, { message: "Vacancy not found" }),
    )
    .get("/runs", () => listRuns(db));
}

export type App = ReturnType<typeof createApp>;
