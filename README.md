# jobservatory

## Requirements

- [Bun](https://bun.com) 1.4 or later

## Getting started

```sh
bun install
bun run dev
```

Then open http://127.0.0.1:3000.

## Agent

An agent finds vacancies through the MCP server at `http://127.0.0.1:3000/mcp`. To connect Claude Code:

```sh
claude mcp add --transport http jobservatory http://127.0.0.1:3000/mcp
```

The agent can do everything the web UI can, so you can work only through it. For example, ask Claude Code to "add hh.ru as a source in jobservatory", "find new vacancies through jobservatory" or "show the vacancies I marked as interested". Run it outside this repository, so it does not load the development instructions in `AGENTS.md`.

Claude Code asks before every tool call. To let it search and read without asking, but still ask before it changes the criteria, sources or vacancy statuses, allow the read and search tools in `~/.claude/settings.json`:

```json
{
  "permissions": {
    "allow": [
      "mcp__jobservatory__start_run",
      "mcp__jobservatory__check_known",
      "mcp__jobservatory__save_vacancies",
      "mcp__jobservatory__finish_run",
      "mcp__jobservatory__get_criteria",
      "mcp__jobservatory__list_sources",
      "mcp__jobservatory__list_vacancies",
      "mcp__jobservatory__get_vacancy",
      "mcp__jobservatory__list_runs"
    ]
  }
}
```

## Scripts

| Script                | What it does                                     |
| --------------------- | ------------------------------------------------ |
| `bun run dev`         | Dev server with hot reload                       |
| `bun run verify`      | Type check, lint, format check and tests         |
| `bun run typecheck`   | Type check                                       |
| `bun run lint`        | Lint                                             |
| `bun run format`      | Format                                           |
| `bun run test`        | Tests                                            |
| `bun run build`       | Build a single executable at `dist/jobservatory` |
| `bun run db:generate` | Generate database migrations                     |

## Configuration

| Variable   | Default     | Description                       |
| ---------- | ----------- | --------------------------------- |
| `HOST`     | `127.0.0.1` | Address the server listens on     |
| `PORT`     | `3000`      | Port the server listens on        |
| `DATA_DIR` | `./data`    | Directory for the SQLite database |
