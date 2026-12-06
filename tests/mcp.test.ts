import { beforeEach, expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { listRuns } from "../src/server/agent-runs";
import { openDb, type Db } from "../src/server/db/client";
import { createMcpHandler, createMcpServer } from "../src/server/mcp";
import {
  getSearchProfile,
  saveSearchProfile,
} from "../src/server/search-profile";
import { createSource, listSources } from "../src/server/sources";
import { listVacancies } from "../src/server/vacancies";

let db: Db;
let client: Client;

beforeEach(async () => {
  db = openDb(":memory:");
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair();
  await createMcpServer(db).connect(serverTransport);
  client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(clientTransport);
});

async function call(name: string, args: Record<string, unknown> = {}) {
  const response = CallToolResultSchema.parse(
    await client.callTool({ name, arguments: args }),
  );
  const [content] = response.content;
  if (content?.type !== "text") throw new Error("expected a text result");
  return {
    isError: response.isError === true,
    text: content.text,
    json: (): unknown => JSON.parse(content.text),
  };
}

const startResult = z.object({
  runId: z.number(),
  criteria: z.string(),
  sources: z.array(z.unknown()),
});
const withId = z.looseObject({ id: z.number() });
const isoDate = expect.stringMatching(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);

const board = {
  name: "Board",
  url: "https://jobs.example.com/search",
  instructions: "First page only",
  requiresLogin: false,
  enabled: true,
};

test("gives the agent instructions and a tool for everything the UI does", async () => {
  const instructions = client.getInstructions();
  expect(instructions).toContain("start_run");
  expect(instructions).toContain("only when the owner asks you to");
  const { tools } = await client.listTools();
  expect(tools.map((tool) => tool.name).toSorted()).toEqual([
    "add_vacancy",
    "check_known",
    "create_source",
    "delete_source",
    "finish_run",
    "get_criteria",
    "get_vacancy",
    "list_runs",
    "list_sources",
    "list_vacancies",
    "save_vacancies",
    "set_criteria",
    "set_vacancy_status",
    "start_run",
    "update_source",
  ]);
});

test("runs a whole search", async () => {
  saveSearchProfile(db, { criteria: "Senior TypeScript, remote" });
  const enabled = createSource(db, board);
  createSource(db, {
    name: "Off",
    url: "https://off.example.com",
    instructions: "",
    requiresLogin: false,
    enabled: false,
  });

  const start = startResult.parse((await call("start_run")).json());
  expect(start.criteria).toBe("Senior TypeScript, remote");
  expect(start.sources).toEqual([
    {
      id: enabled.id,
      name: "Board",
      url: "https://jobs.example.com/search",
      instructions: "First page only",
      requiresLogin: false,
    },
  ]);
  const { runId } = start;

  const saved = (
    await call("save_vacancies", {
      runId,
      vacancies: [
        {
          url: "https://jobs.example.com/1?utm_campaign=x",
          title: "Senior TypeScript developer",
          company: "Acme",
          sourceId: enabled.id,
          agentNote: "Remote, matches the stack",
        },
        {
          url: "https://jobs.example.com/2",
          title: "Unknown source",
          sourceId: 999,
        },
      ],
    })
  ).json();
  expect(saved).toEqual({
    saved: [{ id: expect.any(Number), url: "https://jobs.example.com/1" }],
    skipped: [
      { url: "https://jobs.example.com/2", reason: "unknown sourceId 999" },
    ],
  });

  const known = (
    await call("check_known", {
      urls: [
        "https://jobs.example.com/1#x",
        "https://jobs.example.com/3",
        "nope",
      ],
    })
  ).json();
  expect(known).toEqual({
    known: [{ url: "https://jobs.example.com/1#x", status: "new" }],
    unknown: ["https://jobs.example.com/3"],
    invalid: ["nope"],
  });

  const again = (
    await call("save_vacancies", {
      runId,
      vacancies: [{ url: "https://jobs.example.com/1/", title: "Same" }],
    })
  ).json();
  expect(again).toEqual({
    saved: [],
    skipped: [{ url: "https://jobs.example.com/1", reason: "already saved" }],
  });

  expect(
    (await call("finish_run", { runId, summary: "Found one" })).isError,
  ).toBe(false);

  const [run] = listRuns(db);
  expect(run).toMatchObject({
    summary: "Found one",
    savedCount: 1,
    skippedCount: 2,
    errors: [],
  });
  expect(run?.finishedAt).toBeNumber();
  expect(listVacancies(db)).toMatchObject([
    {
      addedBy: "agent",
      sourceName: "Board",
      runId,
      agentNote: "Remote, matches the stack",
    },
  ]);
});

test("refuses to write to an unknown or finished run", async () => {
  const unknown = await call("save_vacancies", {
    runId: 42,
    vacancies: [{ url: "https://jobs.example.com/1", title: "X" }],
  });
  expect(unknown.isError).toBe(true);

  const { runId } = startResult.parse((await call("start_run")).json());
  await call("finish_run", { runId, summary: "Nothing" });
  const finished = await call("finish_run", { runId, summary: "Again" });
  expect(finished.isError).toBe(true);
  expect(finished.text).toContain("already finished");
});

test("reads and changes the criteria", async () => {
  expect((await call("get_criteria")).json()).toEqual({
    criteria: "",
    updatedAt: null,
  });
  const saved = await call("set_criteria", { criteria: "  Senior Go  " });
  expect(saved.json()).toEqual({ criteria: "Senior Go", updatedAt: isoDate });
  expect(getSearchProfile(db).criteria).toBe("Senior Go");
});

test("manages sources", async () => {
  const created = withId.parse(
    (
      await call("create_source", {
        name: "Board",
        url: "https://jobs.example.com/search",
      })
    ).json(),
  );
  expect(created).toMatchObject({
    instructions: "",
    requiresLogin: false,
    enabled: true,
  });

  const updated = await call("update_source", {
    id: created.id,
    enabled: false,
  });
  expect(updated.json()).toMatchObject({
    name: "Board",
    url: "https://jobs.example.com/search",
    enabled: false,
  });
  expect((await call("list_sources")).json()).toMatchObject([
    { id: created.id, enabled: false },
  ]);
  expect((await call("update_source", { id: 999, name: "X" })).isError).toBe(
    true,
  );

  expect((await call("delete_source", { id: created.id })).isError).toBe(false);
  expect(listSources(db)).toEqual([]);
  expect((await call("delete_source", { id: created.id })).isError).toBe(true);
});

test("adds, lists and sorts vacancies", async () => {
  const source = createSource(db, board);
  const added = await call("add_vacancy", {
    url: "https://jobs.example.com/1?utm_source=mail",
    title: "First",
    description: "Full text",
    sourceId: source.id,
    agentNote: "The owner sent the link",
  });
  expect(added.json()).toMatchObject({
    url: "https://jobs.example.com/1",
    addedBy: "agent",
    runId: null,
    createdAt: isoDate,
  });
  const first = withId.parse(added.json());
  await call("add_vacancy", {
    url: "https://jobs.example.com/2",
    title: "Second",
  });

  const duplicate = await call("add_vacancy", {
    url: "https://jobs.example.com/1",
    title: "Again",
  });
  expect(duplicate.isError).toBe(true);
  expect(duplicate.text).toContain("already saved with status new");
  const unknownSource = await call("add_vacancy", {
    url: "https://jobs.example.com/3",
    title: "Third",
    sourceId: 999,
  });
  expect(unknownSource.isError).toBe(true);

  const page = (await call("list_vacancies", { limit: 1 })).json();
  expect(page).toEqual({
    total: 2,
    vacancies: [expect.objectContaining({ title: "Second" })],
  });
  expect(page).not.toHaveProperty("vacancies.0.description");

  const changed = await call("set_vacancy_status", {
    ids: [first.id, 999],
    status: "dismissed",
  });
  expect(changed.json()).toEqual({ updated: [first.id], notFound: [999] });
  expect(
    (await call("list_vacancies", { status: "dismissed" })).json(),
  ).toMatchObject({
    total: 1,
    vacancies: [{ id: first.id, sourceName: "Board" }],
  });

  expect((await call("get_vacancy", { id: first.id })).json()).toMatchObject({
    description: "Full text",
    status: "dismissed",
  });
  expect((await call("get_vacancy", { id: 999 })).isError).toBe(true);
});

test("lists past runs", async () => {
  const { runId } = startResult.parse((await call("start_run")).json());
  await call("finish_run", { runId, summary: "Nothing new" });
  expect((await call("list_runs")).json()).toMatchObject([
    {
      id: runId,
      summary: "Nothing new",
      startedAt: isoDate,
      finishedAt: isoDate,
    },
  ]);
});

test("answers MCP requests over HTTP", async () => {
  const handler = createMcpHandler(db);
  const response = await handler(
    new Request("http://127.0.0.1:3000/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "test", version: "1.0.0" },
        },
      }),
    }),
  );
  expect(response.status).toBe(200);
  const body: unknown = await response.json();
  expect(body).toMatchObject({
    result: { serverInfo: { name: "jobservatory" } },
  });

  const get = await handler(new Request("http://127.0.0.1:3000/mcp"));
  expect(get.status).toBe(405);
});
