# Messaging Platform

An offline-first messaging platform under development. P0 remains in progress. P1 backend phone authentication has started at the user's request; native encrypted messaging remains gated on reviewed bindings and platform builds. See docs/IMPLEMENTATION_STATUS.md for current evidence and blockers.

## Repository layout

- backend/: CommonJS Express, Sequelize/PostgreSQL, and Socket.IO lifecycle.
- mobile/: React Native CLI JavaScript application with navigation, Redux session state, and a TanStack Query provider. Message history will belong to encrypted SQLite.
- shared/: JavaScript event and response contracts.
- infrastructure/: local storage/call infrastructure and deployment placeholders.
- docs/: milestones, architecture, API contract, and evidence.
- react-app/: preserved web starter, outside P0/P1 delivery.

## Local setup

1. Install Node.js 22 and npm. Native Android additionally requires JDK 17 and Android SDK; iOS requires macOS, Xcode and CocoaPods.
2. Copy root .env.example to .env. Set POSTGRES_PASSWORD and S3_SECRET_KEY to strong local values. This file configures Compose.
3. Copy backend/.env.example to backend/.env. Set DATABASE_URL with the same PostgreSQL database/user/password and host port as root .env. Redis uses the configured REDIS_PORT. Both files are ignored by Git.
4. Start Docker Desktop, then run `docker compose up -d --wait postgres redis minio`. The first MinIO build compiles a pinned upstream source release; see infrastructure/minio/README.md.
5. Run `npm ci --prefix backend`, then `npm run migrate --prefix backend`.
6. Run `npm run dev --prefix backend`. The default listener is 127.0.0.1:4000. The Android emulator uses 10.0.2.2:4000 to reach the host loopback interface. Physical devices require a separately configured development endpoint.
7. Inspect GET /health, /ready and /openapi.json. Readiness returns 503 when PostgreSQL, its baseline schema, or Redis is unavailable. Startup refuses to listen until required dependencies are available.

Root Compose ports can be changed with POSTGRES_PORT, REDIS_PORT, S3_PORT and S3_CONSOLE_PORT. Align backend URLs when changing ports. PostgreSQL migrations are authoritative; startup never calls Sequelize sync().

For a database shared with another application, set `DATABASE_SCHEMA=messaging` in the ignored backend environment. Migrations and all pooled connections use that namespace; models also specify it explicitly. The migration runner rejects an existing schema with unmanaged tables. The current local API uses `calling_system.messaging` on PostgreSQL port 5432; the calling service's existing public tables remain separate. Credentials are local configuration only.

The Socket.IO transport is attached, but P0 rejects all client connections with AUTH_REQUIRED. Legacy email/password and Map-backed authentication files are preserved but unmounted and unsupported. P1 now implements durable HTTP device sessions under /api/v1; realtime admission is still closed.

## Verification

```text
npm run lint --prefix backend
npm test --prefix backend
npm audit --prefix backend --omit=dev
npm run lint --prefix mobile
npm test --prefix mobile
npm run bundle:android --prefix mobile
```

Against a dedicated disposable PostgreSQL database only, set DATABASE_URL and ALLOW_DATABASE_TESTS=1, then run `npm run test:database --prefix backend`. This applies migrations (including concurrent/repeat runs) and rolls back fixture rows. Do not target a production database.

CI defines backend/database checks, mobile JavaScript checks, Android debug compilation, and iOS simulator compilation. A workflow definition is not a passing build result. Local native instructions are in mobile/android/README.md and mobile/ios/README.md.

Build the backend container from the repository root with `docker build -f backend/dockerfile -t messaging-backend:local .`. Deployment must provide DATABASE_URL and REDIS_URL; production PostgreSQL requires verified TLS. The image runs as a non-root user. Nginx/TLS and monitoring are not production-ready configurations yet.

CODEX_SPEC.md contains the user-supplied version 1.0 specification, restored on 15 December 2026. Read it before architectural or technology changes. See docs/P0_FOUNDATIONS.md for the remaining acceptance gates.

## P1 local authentication

F01 backend authentication is opt-in. Apply migrations, then with NODE_ENV=development run `npm run setup:auth --prefix backend` to generate local JWT keys/OTP pepper and enable private development delivery. All secret files stay ignored. No server was restarted by this task. Start it explicitly when needed. See [F01 API/setup](docs/api/F01_AUTH.md) for request schemas, development code delivery, configured SMS adapter requirements and current limitations.

Real PostgreSQL auth verification: set TEST_DATABASE_URL for a dedicated test database and ALLOW_DATABASE_TESTS=1, then run `npm run test:auth --prefix backend`. No application database fallback is used; a fresh owned test schema is cleaned up afterward.
