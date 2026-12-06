# Product

Jobservatory is a personal tool that organizes its owner's job search.

This file holds the current product decisions. Each decision has a one-line reason. Update decisions in place when they change; git keeps the history.

## Scope

- **Single user.** The owner is the only user. Reason: the tool exists for one person's job search.
- **Local only.** The app runs on the owner's Ubuntu machine and is not deployed anywhere. Reason: a personal tool does not need hosting.
- **No authentication.** Reason: the app is local and single-user, and the server listens only on `127.0.0.1`.
