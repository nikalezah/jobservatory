import { expect, test } from "bun:test";
import { localHosts, localOnly } from "../src/server/local-only";

const handler = localOnly(
  () => new Response("ok"),
  localHosts("127.0.0.1", 3000),
);

function request(headers: Record<string, string>) {
  return handler(new Request("http://127.0.0.1:3000/api/x", { headers }));
}

test("allows local requests without Origin", async () => {
  expect((await request({ host: "127.0.0.1:3000" })).status).toBe(200);
  expect((await request({ host: "localhost:3000" })).status).toBe(200);
});

test("allows same-origin browser requests", async () => {
  const response = await request({
    host: "localhost:3000",
    origin: "http://localhost:3000",
  });
  expect(response.status).toBe(200);
});

test("rejects a foreign Host", async () => {
  expect((await request({ host: "evil.example:3000" })).status).toBe(403);
});

test("rejects a foreign Origin", async () => {
  const response = await request({
    host: "127.0.0.1:3000",
    origin: "https://evil.example",
  });
  expect(response.status).toBe(403);
});
