import { expect, test } from "bun:test";
import { createApp } from "../src/server/app";
import { openDb } from "../src/server/db/client";

test("GET /api/health responds ok", async () => {
  const app = createApp(openDb(":memory:"));

  const response = await app.handle("http://localhost/api/health");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});
