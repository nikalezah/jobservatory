import { mkdirSync } from "node:fs";
import { join } from "node:path";
import index from "../web/index.html";
import { createApp } from "./app";
import { openDb } from "./db/client";
import { env, isDev } from "./env";
import { localHosts, localOnly } from "./local-only";
import { createMcpHandler } from "./mcp";

mkdirSync(env.DATA_DIR, { recursive: true });
const db = openDb(join(env.DATA_DIR, "app.db"));
const hosts = localHosts(env.HOST, env.PORT);

const server = Bun.serve({
  hostname: env.HOST,
  port: env.PORT,
  routes: {
    "/api/*": localOnly(createApp(db).fetch, hosts),
    "/mcp": localOnly(createMcpHandler(db), hosts),
    "/*": index,
  },
  development: isDev && { hmr: true, console: true },
});

console.log(`Listening on ${server.url}`);
console.log(`MCP endpoint: ${new URL("/mcp", server.url)}`);
