# Product

Jobservatory is a personal tool that organizes its owner's job search.

This file holds the current product decisions. Each decision has a one-line reason. Update decisions in place when they change; git keeps the history.

## Scope

- **Single user.** The owner is the only user. Reason: the tool exists for one person's job search.
- **Local only.** The app runs on the owner's Ubuntu machine and is not deployed anywhere. Reason: a personal tool does not need hosting.
- **No authentication.** Reason: the app is local and single-user, and the server listens only on `127.0.0.1`.
- **The UI is in English and Russian.** The owner switches the language in the header; the first visit follows the browser language. Reason: the owner's choice.
- **The UI has auto, light and dark themes.** Auto follows the system setting; the owner switches the theme in the header. Reason: the owner's choice.

## Agents

- **The service is a workspace for an agent.** An external agent, such as Claude Code, does the routine work: it finds vacancies, extracts their data and saves them. Reason: collecting vacancies by hand takes too long.
- **The agent can do everything the UI can.** The owner may work only through the agent. The UI is an addition: it makes results easier to review and lets the owner act directly. Reason: the owner wants to be able to work without the UI.
- **Agents connect through MCP.** The service exposes an MCP server and does not call LLMs itself. Reason: the owner wants to use their Claude subscription, which may only be used through Claude Code itself.
- **Vacancy sources are configured in the service.** The owner manages any number of sources of any kind, in the UI or through the agent, and the agent reads them from the service. Reason: the set of sources is varied and changes over time.

## Vacancies

- **Search criteria are one free-form text.** Reason: the agent reads them as written, and structured fields are not needed yet.
- **A vacancy is `new`, `interested` or `dismissed`.** Reason: for now the owner only sorts what the agent finds.
- **No application tracking for now.** Reason: it is out of scope for the first version, and it is not decided whether it comes next.
- **A vacancy URL is unique.** The service normalizes URLs and skips a vacancy it already has, whatever its status. Reason: the agent must not bring back vacancies the owner has already seen.
