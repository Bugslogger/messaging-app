# Messaging Platform

An independently branded, offline-first messaging platform. The current release is milestone P0 foundations; mobile direct chat (P1) remains gated on native and cryptographic compatibility checks.

## Repository layout

- `backend/` — CommonJS Express, Sequelize/PostgreSQL, Socket.IO lifecycle.
- `mobile/` — React Native CLI JavaScript scaffold following the inspected frontend conventions.
- `shared/` — JavaScript event and contract definitions.
- `infrastructure/` — local Docker Compose, Nginx, LiveKit and monitoring placeholders/configuration.
- `infrastructure/livekit/` — separate optional local LiveKit Docker setup; see its README for credentials and commands.
- `docs/` — architecture, API, ADRs, status and runbooks.
- `react-app/` — preserved existing web starter; web is not part of P0/P1 delivery.

## P0 local setup

1. Install Node.js 20+ and npm 10+.
2. Copy `backend/.env.example` to `backend/.env` and set local values.
3. Start local services after Docker Desktop is running: `docker compose up -d postgres redis minio`.
4. Install backend dependencies: `npm ci --prefix backend`.
5. Apply migrations with `npm run migrate --prefix backend`.
6. Start the API with `npm run dev --prefix backend`.
7. Check `GET http://localhost:4000/health` and the contract at `GET http://localhost:4000/openapi.json`.

## Verification

```text
npm run lint --prefix backend
npm test --prefix backend
npm run migrate --prefix backend
```

Native Android/iOS builds and P1 cryptographic/call proofs require the platform prerequisites listed in `docs/architecture.md` and are not represented as passing until actually run.
