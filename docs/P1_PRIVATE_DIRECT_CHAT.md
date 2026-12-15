# P1 - Private direct chat

Status: In progress; first F01 backend slice implemented. Updated 15 December 2026 (Asia/Calcutta).

The user explicitly requested starting P1. Backend authentication is now implemented while native identity/storage and encrypted messaging retain their verification gates. P0 acceptance and full P1 acceptance are still unmet. See ADR 0003 and api/F01_AUTH.md for the scope and current limits.

## Implemented F01 backend

- E.164-syntax phone challenges, random five-minute OTPs, keyed verifiers, durable resend/attempt/phone/IP limits and one-time consumption.
- New device enrollment with bounded opaque public identity material, RS256 access credentials, PostgreSQL session truth, rotating hashed refresh credentials, replay-family revocation and absolute refresh lifetime.
- Authenticated profile and privacy preference storage, bounded owner-only device listing/revocation, current-session logout and account tombstoning with all device/session revocation.
- Strict Yup validation, safe errors, no-store responses, migration 002_device_auth.sql, opt-in signing/provider configuration, private development delivery, optional HTTPS SMS-adapter contract and expiry maintenance.
- OpenAPI schemas and HTTP/database tests. Legacy email/Map auth remains unmounted.

## Verification

- Backend lint passes.
- Regular Jest suite: 19 tests pass.
- Real PostgreSQL auth suite: 20 tests pass, including concurrency, OTP/refresh expiry, retries and attempt persistence, refresh replay, algorithm/issuer rejection, owner isolation, logout, deletion races and TTL maintenance.
- Backend production dependency audit: zero findings.
- Local configured signing keys and development delivery were exercised through HTTP in an isolated database namespace. No live SMS was sent. Test namespaces and consumed code files were removed; the user-stopped server was not restarted.

## Next work and limits

1. Complete approved native identity/prekey and Keychain/Keystore/SQLite integration before mobile sign-in or messaging claims. Identity material is only format/bounds checked on this backend; no reviewed Signal binding or interoperability proof is integrated.
2. Select/configure and verify the actual SMS vendor adapter. Development code files are local-only and refused in production. Owner device re-enrollment and secure identity/key change semantics still require the reviewed protocol integration.
3. F02: consent-based contact discovery, blocking and enforcement, public key bundle publication and atomic prekey claim.
4. F03: authenticated Socket.IO lifecycle, shared message services, ciphertext acceptance/idempotency, local SQLite message projection/outbox, cursor recovery, receipts, typing and offline restart/reconnect.
5. Finish deletion/retention/purge and re-registration policy. Current deletion is a tombstone with immediate revocation/profile clearing, not complete erasure. Privacy preferences are stored; message/contact privacy enforcement is pending. Older revoked device history is bounded but not cursor-paginated.

No mobile login, encrypted chat, two-device native interoperability, calls or complete P1 acceptance is claimed. Mobile source was not changed in this backend slice. Socket.IO still rejects all clients until the authenticated encrypted-message path is implemented.

## Full P1 acceptance

Two registered devices must exchange encrypted text including offline send, reconnect and restart. The server must see only ciphertext; retries must produce one logical message; receipts and block/privacy rules must be enforced. Refresh replay must revoke its family; device revocation must invalidate HTTP and realtime access. Native, interoperability, database, authorization and security tests must substantiate those behaviors.
