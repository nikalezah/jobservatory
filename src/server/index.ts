import { mkdirSync } from "node:fs";
import { join } from "node:path";
import index from "../web/index.html";
import { createApp } from "./app";
import { openDb } from "./db/client";
import { env, isDev } from "./env";

mkdirSync(env.DATA_DIR, { recursive: true });
const app = createApp(openDb(join(env.DATA_DIR, "app.db")));

const server = Bun.serve({
  hostname: env.HOST,
  port: env.PORT,
  routes: {
    "/api/*": app.fetch,
    "/*": index,
  },
  development: isDev && { hmr: true, console: true },
});

console.log(`Listening on ${server.url}`);
