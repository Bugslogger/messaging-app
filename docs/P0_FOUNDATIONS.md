# P0 - Foundations

Status: In progress; acceptance is NOT met. Updated 15 December 2026 (Asia/Calcutta).

## Verified foundation work

- CommonJS application/server structure and migration ownership are preserved. The Sequelize connector now consumes DATABASE_URL and its user model matches the UUID/phone migration.
- Backend lint and 17 HTTP/configuration/transport tests pass. Tests cover dependency readiness failure, liveness, request IDs, safe request errors, OpenAPI path resolution, legacy route isolation and unauthenticated Socket.IO rejection.
- PostgreSQL 16 and Redis 7 started successfully in an isolated Compose project. Concurrent/repeat migrations, real model persistence and duplicate-message constraints passed; test rows were rolled back.
- The real HTTP server started against those services and returned ready. A separate unreachable-dependency check exited with code 1 and did not expose connection credentials. Readiness changed 200 -> 503 -> 200 during a real Redis outage/recovery while liveness stayed 200.
- Backend production dependency audit reports zero findings. The full backend tree still has 24 moderate development-tool findings; these are recorded, not waived.
- Mobile lint, three behavioral tests and a release-mode Android JavaScript bundle pass. The app includes React Navigation, Redux session state, a TanStack Query provider and safe-area setup. The Android emulator endpoint is corrected; release requests fail without an HTTPS endpoint.
- Native navigation peers are explicit compatible-range pins for the existing template. Android activity-restoration setup follows the pinned screens library's instructions; native runtime behavior is still unverified.
- Root and nested environment files and local build/signing artifacts are ignored. Browser token/request logging is removed. Backend failures omit raw credential-bearing exception messages.
- Root Compose credentials/setup are documented, host ports are configurable, and a non-root backend container builds successfully.
- CI now defines backend/database, mobile JavaScript, Android debug and iOS simulator jobs. These definitions have not been run remotely during this session.

## Unresolved acceptance gates

1. Obtain successful Android and iOS native builds. The local Android attempt failed downloading Gradle; the host resolves Java 8 and lacks the detected standard Android SDK. iOS requires a macOS/Xcode runner. JavaScript bundling and a workflow file do not close these gates.
2. Select and review the exact encryption, encrypted SQLite, device-secret storage and call bindings, including versions/licenses, both native builds and interoperability proofs. See P0_COMPATIBILITY.md. No custom crypto or insecure fallback is present.
3. Review and resolve the remaining mobile dependency audit: 37 total findings (5 low, 31 moderate, 1 high). The high image-size finding is in Metro's image parser; its patched major changes the callable API used by this Metro release. No unreviewed fork or forced major upgrade was substituted. The npm production-tree view also includes tooling brought in through React Native.
4. Complete P0 CI verification, including the specification's dependency/secret scanning and test reporting requirements, with actual runner results. Native CI definitions have not been executed remotely.

Legacy email/Map authentication is intentionally preserved but unmounted; its unavailable endpoints are documented. Remounting those files would conflict with the authoritative schema and durable-session requirements. P1 must provide the actual device-session implementation after the gates pass.

On 15 December the user explicitly requested starting P1. Its backend authentication slice is now implemented; this does not mark P0 complete or verify native encryption/call compatibility.

## Local database integration

The API now uses the user-supplied PostgreSQL database calling_system, with its own messaging schema. The existing calling-service public schema was left intact. Migrations created 14 messaging tables and repeat application passed. API startup and PostgreSQL/Redis readiness were verified; the API was subsequently stopped at the user's request. All 17 backend tests pass; non-public-schema persistence/migration verification also passed against an isolated test database. See IMPLEMENTATION_STATUS.md for evidence.

## Specification reconciliation - 15 December 2026

The supplied version 1.0 document is restored verbatim at ../CODEX_SPEC.md. Its section 12 defines P0 as reference inspection with SHAs/licenses, JavaScript scaffolds, CI, Compose, migrations, an OpenAPI skeleton, native build proofs and encryption/call compatibility. The missing-document blocker is resolved. Prior test/build evidence above was obtained on 14 December; no native success or fresh test run is inferred from this documentation update.

Production load benchmarks, an independent cryptographic audit, backup/restore drills, monitoring and store/release readiness are release-hardening requirements; they should not be presented as prerequisites for every P0 scaffold task. Library/license review, compatible native builds and the prescribed P0 quality checks still need evidence. Full cross-network/background calls are P3 acceptance, while library compatibility proof remains P0. Native encrypted messaging remains gated on verified compatibility; the separately authorized P1 backend auth slice is tracked in ADR 0003.
