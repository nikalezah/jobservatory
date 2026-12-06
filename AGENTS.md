# AGENTS.md

## Stack

- **Bun 1.4**: runtime, package manager, bundler, test runner, type checker (`bun check`), formatter (`bun fmt`)
- **Elysia 2 (RC)** + **Eden**: HTTP API and its typed client
- **Drizzle ORM 1.0 (RC)** + **SQLite** (`bun:sqlite`)
- **Zod 4**: validation
- **React 19**, **TanStack Router** (code-based routes), **TanStack Query**, **TanStack Table**
- **Tailwind CSS 4**, **shadcn/ui** (style `base-nova`, Base UI primitives), lucide-react
- **React Hook Form**, **Recharts**
- **Oxlint** with type-aware rules

Elysia 2 and Drizzle 1.0 are release candidates. Most tutorials and model knowledge describe Elysia 1.x and Drizzle 0.x. Check the installed version's types in `node_modules` before relying on memory.

## Commands

| Command               | What it does                                        |
| --------------------- | --------------------------------------------------- |
| `bun install`         | Install dependencies                                |
| `bun run dev`         | Dev server with hot reload at http://127.0.0.1:3000 |
| `bun run verify`      | Type check, lint, format check and tests            |
| `bun run typecheck`   | `bun check`                                         |
| `bun run lint`        | `oxlint --type-aware`                               |
| `bun run format`      | `bun fmt`                                           |
| `bun run test`        | `bun test`                                          |
| `bun run build`       | Single executable at `dist/jobservatory`            |
| `bun run db:generate` | Generate SQL migrations from the Drizzle schema     |

Run `bun run verify` before every commit.

Always run scripts with `bun run <name>`. `bun check` and `bun fmt` run a `package.json` script of the same name instead of the built-in command, so never add scripts named `check` or `fmt`.

## Layout

- `src/server/index.ts`: entry point. `Bun.serve` sends `/api/*` to Elysia, `/mcp` to the MCP server and everything else to the SPA. `/api/*` and `/mcp` accept only a local `Host` and `Origin` (`src/server/local-only.ts`).
- `src/server/app.ts`: `createApp(db)` builds the Elysia app under `/api` and exports `type App` for Eden.
- `src/server/mcp.ts`: the MCP server agents connect to: its tools and the instructions agents receive.
- `src/server/{sources,search-profile,vacancies,agent-runs}.ts`: data access shared by the API and the MCP server.
- `src/server/env.ts`: environment variables (`HOST`, `PORT`, `DATA_DIR`), validated with Zod.
- `src/server/db/client.ts`: `openDb(path)` returns Drizzle over `bun:sqlite` and applies pending migrations.
- `src/server/db/schema.ts`: the Drizzle schema.
- `src/shared/schemas.ts`: Zod schemas shared by the API, the MCP server and the frontend forms. It imports nothing but `zod`.
- `src/web/index.html`: frontend entry, imported by the server as a Bun HTML import.
- `src/web/main.tsx`, `src/web/router.tsx`, `src/web/routes/`: React app and routes.
- `src/web/components/ui/`: shadcn/ui components.
- `src/web/lib/api.ts`: the Eden client and `unwrap`; `src/web/lib/queries.ts`: TanStack Query options.
- `src/web/lib/messages.ts`: every UI text in English and Russian; `src/web/lib/i18n.tsx`: `useI18n()` returns the current texts and date format.
- `src/web/lib/theme.ts`: the auto/light/dark theme. The inline script in `src/web/index.html` applies the saved theme before the first paint.
- `tests/`: `bun test` files.
- `scripts/build.ts`: builds the single executable.
- `drizzle/`: SQL migrations from `bun run db:generate`. A Bun macro (`src/server/db/read-migrations.ts`) inlines them at transpile time, so the executable needs no `drizzle/` folder. Restart `bun run dev` after generating a migration.

## Conventions

- Bun only. No Node.js, npm, Vite, Vitest, Jest, ESLint or Prettier. Prefer Bun APIs (`bun:sqlite`, `Bun.file`, `Bun.serve`).
- TypeScript is strict. Use `import type` for type-only imports.
- No comments that restate the code. Write a comment only when the reason is not visible in the code: a workaround for a library bug (link the issue), a non-obvious constraint, or code that looks wrong on purpose. No commented-out code, no JSDoc that repeats the types.
- Frontend imports use the `@/` alias for `src/web`.
- The frontend talks to the API only through Eden (`@/lib/api`), and fetches data with TanStack Query.
- Every action in the UI has an MCP tool in `src/server/mcp.ts`, because the owner may work only through the agent (`PRODUCT.md`). When you add an action, add it to both.
- Never hardcode UI text in components. Add it to both languages in `src/web/lib/messages.ts` and read it through `useI18n()`.
- Routes are defined in code in `src/web/router.tsx`. There is no file-based route generation.
- Add UI components with `bunx shadcn add <component>`. `components.json` is already configured; `shadcn init` does not work here because the CLI cannot detect a framework.
- The server binds to `HOST`, which defaults to `127.0.0.1`. Never bind to `0.0.0.0`.
- Data lives in `DATA_DIR` (default `./data`, ignored by git). Never hardcode another data path.
- Tests use `openDb(":memory:")` and never touch `DATA_DIR`.
- Product decisions live in `PRODUCT.md`. Read it before changing user-visible behavior or the data model. When the user makes a product decision, record it there with a one-line reason, and update or remove the decisions it replaces.

## Workarounds

- `patches/@tanstack%2Frouter-core@*.patch` (applied by `bun install` through `patchedDependencies`): the Bun dev server links one side of an import cycle as `null` ([oven-sh/bun#40248](https://github.com/oven-sh/bun/issues/40248)), and the cycle between `router.js` and `load-client.js` in `@tanstack/router-core` makes every page throw `Cannot read properties of null (reading 'replaceRouteChunk')` in `bun run dev`. The patch defers that read until it is called. Production builds are not affected. When you upgrade `@tanstack/router-core`, recreate the patch with `bun patch`; remove it once Bun ships the fix.

## Docs

- Bun: `node_modules/bun-types/docs` (matches the installed version), https://bun.com/llms.txt
- Elysia: https://elysiajs.com/llms.txt; Elysia 2 changes: https://elysiajs.com/blog/elysia-20
- Drizzle: https://orm.drizzle.team/llms.txt
- TanStack: https://tanstack.com/llms.txt
- shadcn/ui: https://ui.shadcn.com/llms.txt; Base UI: https://base-ui.com/llms.txt
- Zod: https://zod.dev/llms.txt
- Oxlint: https://oxc.rs/llms.txt
