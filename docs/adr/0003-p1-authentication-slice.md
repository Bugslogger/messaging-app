# ADR 0003: Begin the P1 backend authentication slice

Date: 15 December 2026. Status: Implemented for local development and automated verification; overall P0 and P1 acceptance remain unmet.

## Context and decision

The user explicitly requested starting P1 after supplying the binding specification. Proceed with F01's backend authentication/session slice while retaining the native cryptography/storage gates for messaging and mobile sign-in. This updates the earlier milestone order at the user's direction; it is not evidence that P0 passed.

Keep CommonJS Express/Sequelize/PostgreSQL and the existing layers. Add only additive SQL migrations, models, strict Yup schemas, thin controllers, a device-session middleware and shared business services. Preserve the incompatible legacy email/Map-backed implementation unmounted.

Use pinned jsonwebtoken 9.0.3 for RS256 access tokens and Yup 1.7.1 for request schemas. Node's reviewed crypto primitives provide random OTP/bearer material, keyed OTP/IP verifiers and refresh-token hashes. No messaging cryptographic protocol is implemented. Native public identity input is opaque bounded base64 until the reviewed protocol binding is selected.

Development delivery writes short-lived ignored local files with restrictive requested file modes; it is unavailable in production. An optional authenticated HTTPS delivery-adapter contract avoids choosing an unapproved SMS vendor. No code is returned in an API response or application log; a consumed challenge cannot be reused. Configuration remains opt-in and fails closed when incomplete.

## Consequences and limits

Durable per-device sessions, rotation/reuse revocation and account/device authorization can be tested independently against real PostgreSQL. The mobile app cannot use fabricated identity keys or plaintext secret persistence to simulate native compatibility. Socket.IO remains closed until authenticated realtime and encrypted messaging behavior are implemented.

Account deletion currently revokes sessions/devices, clears profile and removes public prekeys while retaining a phone tombstone and existing ciphertext history. A retention/purge policy and re-registration semantics require an explicit later decision; full erasure is not claimed. Refresh network retries may intentionally trigger family revocation; clients must serialize refresh and handle reauthentication.

See [F01 API and verification](../api/F01_AUTH.md) for the implemented boundaries and [implementation status](../IMPLEMENTATION_STATUS.md) for actual evidence.
