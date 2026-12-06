import { beforeEach, expect, test } from "bun:test";
import { treaty } from "@elysia/eden";
import { createApp } from "../src/server/app";
import { openDb } from "../src/server/db/client";

let api: ReturnType<typeof treaty<ReturnType<typeof createApp>>>["api"];

beforeEach(() => {
  api = treaty(createApp(openDb(":memory:"))).api;
});

const source = {
  name: "Example board",
  url: "https://jobs.example.com/search?q=typescript",
  instructions: "Look at the first two pages.",
  requiresLogin: false,
  enabled: true,
};

test("creates, updates and deletes a source", async () => {
  const created = await api.sources.post(source);
  expect(created.status).toBe(200);
  const id = created.data?.id ?? 0;

  const updated = await api.sources({ id }).put({ ...source, enabled: false });
  expect(updated.data).toMatchObject({ id, enabled: false });

  expect((await api.sources({ id }).delete()).status).toBe(200);
  expect((await api.sources.get()).data).toEqual([]);
  expect((await api.sources({ id }).delete()).status).toBe(404);
});

test("rejects an invalid source", async () => {
  const response = await api.sources.post({ ...source, url: "ftp://x" });
  expect(response.status).toBe(422);
});

test("saves the search criteria", async () => {
  expect((await api["search-profile"].get()).data?.criteria).toBe("");
  await api["search-profile"].put({ criteria: "  Senior TypeScript  " });
  expect((await api["search-profile"].get()).data?.criteria).toBe(
    "Senior TypeScript",
  );
});

test("adds a vacancy by hand, refuses a duplicate URL and changes status", async () => {
  const vacancy = {
    url: "https://jobs.example.com/42/?utm_source=tg",
    title: "Backend developer",
    company: "",
  };
  const created = await api.vacancies.post(vacancy);
  expect(created.status).toBe(201);
  expect(created.data).toMatchObject({
    url: "https://jobs.example.com/42",
    company: null,
    status: "new",
    addedBy: "owner",
  });

  const duplicate = await api.vacancies.post({
    ...vacancy,
    url: "https://jobs.example.com/42#top",
  });
  expect(duplicate.status).toBe(409);

  const id = created.data && "id" in created.data ? created.data.id : 0;
  await api.vacancies({ id }).patch({ status: "dismissed" });
  const dismissed = await api.vacancies.get({ query: { status: "dismissed" } });
  expect(dismissed.data).toHaveLength(1);
  const fresh = await api.vacancies.get({ query: { status: "new" } });
  expect(fresh.data).toEqual([]);
});
