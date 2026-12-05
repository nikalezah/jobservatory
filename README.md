# jobservatory

## Requirements

- [Bun](https://bun.com) 1.4 or later

## Getting started

```sh
bun install
bun run dev
```

Then open http://127.0.0.1:3000.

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
