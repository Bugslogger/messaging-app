# Implementation status

Updated: 15 December 2026 (Asia/Calcutta). Execution evidence through 15 December used Node v24.15.0 and npm 11.13.0 on Windows. Earlier recorded host/version results are historical; they are not current evidence.

P0 remains in progress. On 15 December the user explicitly requested starting P1; its F01 backend slice is now implemented and verified locally. Native login/key storage and encrypted messaging retain their compatibility/security gates. P1 acceptance is not met.

| Requirement | Status | Current evidence / remaining work |
|---|---|---|
| Binding specification | Restored/read | User supplied version 1.0 via Downloads/CODEX_SPEC (1).md; copied verbatim to root CODEX_SPEC.md on 15 December 2026 and reconciled P0 scope with section 12. |
| Reference inspection | Recorded | docs/architecture.md retains reference SHAs and prior inspection notes. Existing starter provenance/license conclusions still require review before distribution. |
| Backend app/server lifecycle | Verified locally | Lint and 19 regular tests pass; real readiness 200 -> 503 -> 200 across a Redis outage/recovery while liveness stays 200. Unavailable dependencies prevent startup without credential disclosure. Socket.IO rejects unauthenticated clients. Malformed API bodies consume the rate-limit budget. |
| PostgreSQL migration baseline | Verified locally | PostgreSQL 16 Compose service healthy; concurrent/repeat migration, real model round-trip and message uniqueness checks pass; fixture transaction rolled back. |
| Persistence integration | Verified locally | Sequelize consumes url/options; UUID/phone User model matches the authoritative migration; startup/readiness check the baseline schema/ledger. No production auto-sync. |
| OpenAPI contract | Expanded/tested | Health/readiness plus F01 OTP, refresh/logout, profile and device schemas/security/error envelopes are documented. Native/message routes remain pending. |
| Secrets/logging | Corrected | Root/nested .env files ignored, examples remain trackable, sensitive browser logs removed, failure logs omit raw connection/error data. |
| Backend dependency audit | Production clear; dev findings open | npm audit --omit=dev: 0 findings. Full tree: 24 moderate findings, no high/critical. Compatible updates and a scoped Sequelize UUID override applied and real persistence rechecked. |
| Mobile JavaScript scaffold | Verified locally | Lint, 3 tests and Android JavaScript bundle pass. Navigation/Redux/TanStack Query/safe-area providers wired; navigation peers pinned for the existing RN template. |
| Mobile dependency audit | Open | 37 total: 5 low, 31 moderate, 1 high. Production-tree view: 23 (5 low, 17 moderate, 1 high), including RN tooling. Metro image-size high requires a compatible patch or coordinated native-stack upgrade; no force upgrade applied. |
| Backend container | Builds locally | Non-root Node 22 Alpine image builds; container readiness and OpenAPI returned 200, runtime UID 1000; graceful SIGTERM exit code 0. Root build context excludes env/signing/local files. Production requires supplied DB/Redis URLs and verified PostgreSQL TLS. |
| Local PostgreSQL/Redis | Healthy | Isolated Compose project messaging-p0-check, loopback ports 55432/56379, generated local credentials under ignored .local/p0/. |
| Local object storage/call service | Healthy locally; compatibility open | MinIO built from explicit upstream source and all three Compose services passed health checks; MinIO readiness HTTP 200. Separate LiveKit container started and HTTP endpoint returned 200. No attachment, media or native call interoperability claim. |
| CI | Defined; not remotely verified | Backend/database, mobile JS, Android and macOS iOS jobs in .github/workflows/ci.yml. No remote run is claimed. |
| Android native build | Blocked | assembleDebug failed downloading Gradle (connect timeout). Current PATH Java is 1.8.0_491; standard Android SDK not found. JDK 17/SDK setup and a passing build still required. |
| iOS native build | Blocked | Windows cannot run Xcode; a passing macOS runner result is required. |
| Reviewed encryption/storage/call binding | Blocked | No selected/approved binding versions or interoperability evidence. docs/P0_COMPATIBILITY.md records inspection and exact remaining proofs. |
| P0 acceptance | NOT met | Specification restored. Native builds, reviewed library compatibility and prescribed CI/security checks still need evidence; production hardening is tracked separately per section 12. |
| P1 F01 backend authentication | Implemented/tested locally | OTP/device signup, RS256 access, atomic refresh/reuse revocation, profile/privacy preferences, device controls and account tombstone. 20 real PostgreSQL HTTP/security tests pass; see docs/api/F01_AUTH.md. |
| P1 private direct chat acceptance | NOT met | Native login/key storage, reviewed identity/prekey binding, contacts/block enforcement, authenticated sockets, encrypted message transport and local SQLite outbox/sync/receipts remain pending. |

## Reproducible checks

```text
npm run lint --prefix backend
npm test --prefix backend
npm audit --prefix backend --omit=dev
npm run lint --prefix mobile
npm test --prefix mobile
npm run bundle:android --prefix mobile
```

Dedicated test database only: set DATABASE_URL and ALLOW_DATABASE_TESTS=1, then run `npm run test:database --prefix backend`. It runs concurrent/repeat migrations and rolls back fixture data. Runtime health checks were also performed against the real HTTP server with an isolated PostgreSQL/Redis environment; no secret values are included here.

The isolated verification environment uses generated credentials in ignored .local/p0/.env. Do not copy credentials into this status document or commit those local files.

See [P0](P0_FOUNDATIONS.md), [compatibility proofs](P0_COMPATIBILITY.md), [P1](P1_PRIVATE_DIRECT_CHAT.md), [P2](P2_GROUPS_MEDIA.md), [P3](P3_CALLS.md), [P4](P4_EXPANSION.md), and [change log](CHANGE_LOG.md).

## Local infrastructure evidence

- `docker compose --env-file .local/p0/.env -p messaging-p0-check up -d --wait postgres redis minio`: all three services healthy.
- MinIO source tag resolved to commit `9e49d5e7a648f00e26f2246f4dc28e6b07f8c84a`; source image compiled successfully. Development use only; archived-upstream production review remains open.
- `docker compose --env-file .local/p0/livekit.env -f infrastructure/livekit/docker-compose.yml -p messaging-p0-livekit-check --profile livekit up -d --wait`: started; HTTP endpoint on 7880 returned 200. This does not prove media connectivity.
- Actual Redis stop/start exercised readiness degradation/recovery with the HTTP process alive.
- Android build attempted before timeout adjustment: Gradle download failed with a connection timeout. Increasing the wrapper network timeout is a configuration change, not a successful build.

At the last verification on 14 December, local PostgreSQL/Redis/MinIO and LiveKit verification services were running on loopback. Temporary backend check containers were removed. Generated local credentials and build logs remain ignored under .local/p0/.

## User-supplied local PostgreSQL integration

- The requested calling_system database already existed at 127.0.0.1:5432 and contained 12 public calling-service tables. No database creation or adoption of those tables was necessary.
- Created the dedicated messaging namespace and applied 001_initial_schema.sql there: 14 tables including the migration ledger. A repeat migration passed. Existing public table definitions were compared before and after and were unchanged.
- Added validated DATABASE_SCHEMA configuration, namespace-scoped model/pool/migration behavior and an unmanaged-schema migration guard. The guard correctly rejected the pre-existing public schema; schema validation tests reject system and malformed names.
- Backend lint and all 17 tests passed. The real database verification command also passed against the isolated test database using a non-public messaging namespace; fixtures were rolled back. No fixtures were inserted into the shared calling-service database.
- Saved supplied connection credentials only in ignored backend/.env. The trailing backslash in the user message was treated as punctuation, not part of the database name.
- API startup was verified at http://127.0.0.1:4000 against calling_system.messaging and the local Redis service; it was subsequently stopped at the user's request. Health/OpenAPI returned 200; readiness reports both PostgreSQL and Redis up. PID and logs are in ignored .local/p0/.
- Database integration is resolved. The specification is now restored; native builds, reviewed security/storage/call bindings and remaining quality/security verification still gate overall P0 acceptance and P1 startup.

## Specification supplied - 15 December 2026

- Read the user-provided CODEX_SPEC (1).md and copied it byte-for-byte to root CODEX_SPEC.md; version 1.0 is dated 14 December 2026. Source/target SHA-256 equality was verified.
- Resolved the missing-document blocker and reconciled P0 with section 12. Full production deployment, load benchmark, independent audit and release readiness belong to release hardening; P0 still requires native builds and encryption/call compatibility proofs.
- The document's embedded initial prompt is project reference material, not a new request to restart the API or execute every milestone. The prior server-stop instruction remains in effect.
- This update changes documentation only. Previously recorded tests have not been rerun and no additional native compatibility claim is made.

## P1 F01 backend slice - 15 December 2026

- Scope began on the user's explicit instruction to start P1. ADR 0003 records the backend boundary; unresolved native and encrypted messaging gates remain.
- Added and applied 002_device_auth.sql to the local calling_system.messaging namespace. Schema remains isolated from the calling service's public tables. Migration repeat passed.
- Implemented strict phone/OTP/device/profile schemas, non-enumerating challenge responses, protected verifiers, database-backed resend/attempt/IP/phone limits, one-time consume, five-minute RS256 access, hashed rotating refresh tokens, family reuse revocation, per-request DB authorization, profile/preferences, owned device controls and account tombstoning.
- Authentication is opt-in and fails closed on incomplete keys/provider configuration. Generated local JWT signing keys and pepper are stored only in ignored .local/auth/ and backend/.env. Development code delivery is private file-based, expires, never appears in HTTP responses/logs and is rejected in production. No real SMS was sent or verified.
- `npm run lint --prefix backend`: passed. `npm test --prefix backend`: 5 suites / 19 tests passed. `npm run test:auth --prefix backend` with an isolated dedicated test database: 1 suite / 20 tests passed. Total: 39 tests across the two commands. Test namespaces were removed.
- Real PostgreSQL coverage includes concurrent initial/repeat migrations, OTP consume/retry/exhaustion/expiry, distributed quotas, provider failure, refresh races/reuse/forged secret, JWT issuer/algorithm/expiry, cross-account device denial, profile validation, current-device logout, deletion/login race, maintenance and bounded owner-only device lists. A recreated service instance accepts durable unrevoked sessions.
- Actual local signing configuration plus development file delivery were exercised through HTTP in an isolated namespace: readiness, code request/consume, protected profile, logout and subsequent denial passed. Consumed delivery file and test schema were removed. No fixture users were added to the shared local application database.
- `npm audit --prefix backend --omit=dev`: zero findings. New direct auth dependencies are pinned to jsonwebtoken 9.0.3 and Yup 1.7.1. Manifest/lockfile and workflow YAML validation passed. CI now runs the real PostgreSQL auth suite; no remote CI success is claimed.
- Account deletion retains a phone tombstone and existing encrypted history pending retention/purge/re-registration policy; full erasure is not implemented. Public identity input is format/bounds checked only; protocol validation/interoperability remains pending. Profile preferences are stored but chat/contact privacy enforcement is not implemented yet.
- The user-stopped backend was not restarted; tests used ephemeral HTTP listeners. Mobile code was unchanged in this slice. Socket.IO still rejects all client connections. F02/F03 and full P1 are not complete.
