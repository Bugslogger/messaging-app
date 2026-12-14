# Messaging Platform engineering constraints

- Read `CODEX_SPEC.md` before changing architecture or technology selections.
- Application source is JavaScript/JSX only. Do not add TypeScript, `tsconfig.json`, or TypeScript-authored app code.
- Preserve the supplied CommonJS backend conventions (`app.js`, `server.js`, layered folders) and the frontend reference conventions (`src/api`, `src/redux`, `src/routes`, `src/hooks`, `src/utils`, `src/view`, `src/components`).
- PostgreSQL migrations are authoritative; do not use production auto-sync.
- SQLite is the mobile message projection/source of truth; Redux is for session/UI state, and TanStack Query is for server data that is not the local message history.
- Do not invent cryptography or claim native/call compatibility until reviewed libraries and platform builds are verified.
- Keep secrets out of source, fixtures, logs, and committed environment files. Use `.env.example` only.
- Run the documented checks and update `docs/IMPLEMENTATION_STATUS.md` with factual evidence after milestone work.

The architecture references and inspected commit SHAs are documented in `docs/architecture.md`.
