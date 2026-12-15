# Implementation change log

This document records meaningful implementation changes and verification as work progresses. Detailed requirement-level status and blockers are maintained in [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

## 15 December 2026 - P1 F01 backend authentication

- Started the backend P1 slice on the user's explicit instruction while retaining native encryption/storage/call gates. Added ADR 0003 and the F01 API/limitations document.
- Added and applied additive device-auth migration; implemented protected OTP lifecycle, durable device sessions, RS256 JWT access, transactional refresh rotation/reuse revocation, strict validation, profile/preferences, bounded owner device list/revocation, logout and account tombstone.
- Added opt-in fail-closed configuration, ignored local key setup, private development delivery, an optional authenticated HTTPS delivery-adapter contract and OTP maintenance. No live SMS integration or encrypted messaging is claimed.
- Backend lint, 19 regular tests and 20 real PostgreSQL auth/security tests passed; production dependency audit reports zero findings. Configured key/development delivery HTTP flow also passed in an isolated namespace; test schemas/files were cleaned up.
- Expanded OpenAPI and CI. Backend remains stopped at user request; no mobile/native build or remote CI success is claimed.

## 15 December 2026 - Specification restored

- Read the supplied version 1.0 specification and restored it verbatim to root CODEX_SPEC.md.
- Resolved the missing-document blocker and reconciled P0 acceptance with section 12, separating production release hardening from foundation/library compatibility proofs.
- Updated current status to reflect the user-requested API stop. No server restart, application change or fresh test/native build result is claimed.

## 14 December 2026 - Supplied PostgreSQL integration

- Connected to the supplied local calling_system database, which already contained a separate calling-service schema. Credentials are stored only in ignored local configuration.
- Added a dedicated messaging namespace, validated schema selection, explicit model namespace, connection search path and an unmanaged-schema migration guard. Applied/repeated the baseline migration; public table definitions remained unchanged.
- Backend lint and 17 tests passed. Non-public-schema persistence/concurrent migration checks passed against an isolated test database with rolled-back fixtures.
- Started the API at 127.0.0.1:4000 using calling_system.messaging; health, OpenAPI and dependency readiness checks passed. Overall P0/native/cryptography gates remain open.

## 14 December 2026 - P0 corrective work and fresh verification

- Corrected Sequelize configuration and the UUID/phone user model; kept SQL migrations authoritative and unsupported legacy authentication unmounted.
- Added schema/dependency readiness, bounded startup, Redis recovery, authenticated-only transport admission (all P0 clients rejected), graceful dependency shutdown, and pre-parser API abuse limiting.
- Serialized migration deploys and added real database verification; concurrent/repeat migrations, persistence round-trip and uniqueness constraints passed with rolled-back fixtures.
- Backend lint and 12 tests passed. A real Redis outage produced readiness 200 -> 503 -> 200 while liveness stayed healthy. Startup failure did not expose connection credentials.
- Protected environment/signing/local files, removed sensitive web logs, corrected local setup documentation, and added a non-root backend image. The built container passed readiness/OpenAPI checks as UID 1000.
- Applied compatible dependency updates. Backend production audit is clear; 24 moderate dev-tree findings remain. Mobile retains 37 findings including one high Metro image parser finding; forced incompatible upgrades were not applied.
- Wired mobile navigation/provider foundations, pinned navigation peers for the existing RN template, added lint/test configuration and verified three tests plus Android JavaScript bundling.
- Added Android and macOS iOS CI jobs. Local Android compilation failed downloading Gradle and current host prerequisites are incomplete; no native success is claimed.
- Restored local service verification: Docker is running; PostgreSQL/Redis/source-built MinIO pass Compose health checks; LiveKit starts and its HTTP endpoint returns 200. Public upstream MinIO image pulls failed; a pinned upstream source release is used for the development fixture.
- Recorded exact compatibility proof requirements in P0_COMPATIBILITY.md and corrected stale status/architecture statements. CODEX_SPEC.md is still missing, native/security-library gates remain open, P0 is not complete, and P1 has not started.

## 14 December 2026 — P0 foundation work

- Added a separate, loopback-only LiveKit Docker Compose profile with environment-based local credentials and setup instructions. Container and media connectivity verification remain pending.

- Generated React Native CLI Android/iOS projects and installed matching CLI, Babel, and Metro dependencies; native build verification remains open.
- Attempted the Android debug build; Gradle downloaded and started, but the build was interrupted before completion. iOS cannot be built on the current Windows host.
- Corrected OpenAPI server paths, removed URL logging, bounded incoming request IDs, and standardized invalid/oversized request errors; backend lint and five tests passed.
- Applied the initial migration twice successfully against an isolated PostgreSQL 16.3 cluster, then stopped it.

- Added separate milestone documents for P0 through P4, linked from the implementation status, for ongoing updates.

- Inspected the backend and frontend reference repositories; their commit SHAs and license findings are recorded in [architecture.md](architecture.md).
- Added root engineering instructions, setup documentation, Docker Compose, and a backend CI workflow.
- Reworked the backend application and server entry points; added request IDs, health and OpenAPI endpoints, error handling, configuration, logging, and shutdown handling.
- Added an initial PostgreSQL migration and migration runner for core messaging entities, plus shared JavaScript event and response definitions.
- Added a JavaScript mobile scaffold and dependency lockfile. Android and iOS native project files and builds remain outstanding.
- Added backend linting and health/error integration tests. The last recorded run passed lint and two tests.

### Open issues

- P0 is incomplete: native builds and encryption/call library compatibility have not been proven. The migration was not verified because local PostgreSQL rejected the configured credentials.
- The prior backend authentication and user routes are no longer mounted, and dependencies used by those legacy routes were removed. Their files remain, but those endpoints are unavailable in the current application.
- The last backend dependency install reported 43 audit findings, including two critical findings; they require review.
- P1 direct chat has not started; its prerequisite checks remain open.
