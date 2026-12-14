# P0 — Foundations

Status: In progress. Updated 14 December 2026.

## Completed work

- Inspected both reference repositories; commit SHAs and license findings are in [architecture.md](architecture.md).
- Added backend foundations, a PostgreSQL migration baseline, an OpenAPI skeleton, shared JavaScript definitions, Compose, CI, and a mobile JavaScript scaffold.
- Backend lint and five integration tests passed, covering health, errors, request limits and OpenAPI paths. Logs no longer include request URLs.
- The initial migration and repeat run passed against an isolated local PostgreSQL 16.3 cluster.
- Generated native Android/iOS projects using the official React Native CLI; details and limitations are in [ADR 0002](adr/0002-native-template.md).
- Added a separate local LiveKit Docker Compose profile in `infrastructure/livekit/`; container startup and call compatibility remain unverified until Docker is available.

## Pending and blockers

- Verify native Android and iOS builds; Xcode is unavailable on the current Windows host.
- Android `gradlew.bat assembleDebug --no-daemon` downloaded Gradle 8.10.2 and started its daemon, but was interrupted before completion; no build result is claimed.
- Prove reviewed encryption, encrypted storage, and call library compatibility, licensing, and interoperability.
- Verify Compose services and migrations together; the normal local PostgreSQL endpoint rejected the configured credentials and Docker's daemon was unavailable at the last check.
- Review dependency audit findings and complete the remaining P0 quality, infrastructure, and CI requirements.
- The previous backend auth and user routes are no longer mounted; assess and resolve their availability as part of preserving existing work.

P0 acceptance remains unmet. See [implementation status](IMPLEMENTATION_STATUS.md) and the [change log](CHANGE_LOG.md) for evidence and history.
