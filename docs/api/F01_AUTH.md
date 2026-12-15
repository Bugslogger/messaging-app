# F01 backend phone authentication

Implemented 15 December 2026. This is the first P1 backend slice, not complete P1 or a verified native encrypted messenger.

## Local development

1. Configure the ignored backend/.env with the local PostgreSQL URL/schema and Redis URL. The current app uses calling_system.messaging; the calling service's public schema is separate.
2. Run `npm run migrate --prefix backend` to apply 002_device_auth.sql.
3. With NODE_ENV=development in the local environment, run `npm run setup:auth --prefix backend`. It creates a local RSA signing pair and OTP verifier pepper, enables authentication in the ignored environment and selects development delivery. Existing signing files are preserved; secret values are never printed.
4. Start the backend explicitly with `npm run dev --prefix backend` when needed. The user's stopped server has not been restarted by this implementation task.
5. Request a challenge through POST /api/v1/auth/otp/request. For local development only, open the corresponding .local/otp/<challengeId>.json in your editor to obtain the delivered code. Use that exact code and challenge in the verify request. There is no fixed OTP or HTTP code-disclosure endpoint. Files are removed on successful consumption and expired files are purged by maintenance. Protect local filesystem access/ACLs; Git ignore is not access control.

JWT keys under .local/auth/ are server access-token signing keys. They are not mobile encryption identities. The backend accepts bounded canonical base64 public identity material; reviewed Signal binding/format validation and interoperability are still pending. Do not generate substitute messaging keys to complete a mobile login demonstration.

## HTTP contract

All paths below use /api/v1. Responses use the data/meta or error envelope and Cache-Control: no-store. OpenAPI contains the schemas.

| Method/path | Input and behavior |
|---|---|
| POST /auth/otp/request | phoneE164. Returns challengeId, expiresIn and retryAfter with HTTP 202; never returns a code or account-existence flag. |
| POST /auth/otp/verify | phoneE164, challengeId, six-digit code, device.publicIdentityKey and optional device.label. Consumes the challenge and creates a new server-owned device and session. Returns profile, deviceId, bearer access/refresh credentials. |
| POST /auth/refresh | refreshToken. Atomically rotates the session; refresh-token reuse revokes the family. |
| POST /auth/logout | Bearer access token and empty JSON object. Revokes the current session family; other devices remain signed in. |
| GET /users/me | Bearer token. Reads the authenticated owner's profile. |
| PATCH /users/me | Bearer token. displayName and/or privacySettings containing readReceipts, lastSeen and profilePhoto. Unknown fields and implicit type conversions are rejected. Preferences are stored; chat/contact privacy enforcement belongs to pending F02/F03. |
| DELETE /users/me | Bearer token. Tombstones the account, clears profile, removes public prekeys and revokes all owned devices/sessions. |
| GET /devices | Bearer token. Owner-scoped active devices first plus recent revoked history; maximum 100 records, with hasMore for omitted history. |
| DELETE /devices/:id | Bearer token. Revokes an owned device and all its session families. Cross-account IDs return 404. |

Phone validation enforces E.164 syntax, not a carrier/number-ownership claim. Ownership is established only by successful code delivery/consumption. Each successful OTP enrollment creates a new device ID; refresh retains that device. There can be at most ten active devices.

## Security and persistence

- Five-minute OTP lifetime, five attempts, 60-second resend cooldown, five phone requests/hour and 30 IP requests/hour. PostgreSQL advisory/row locks enforce limits and consumption across instances. Request IPs and code verifiers use keyed HMAC; the pepper stays outside the database. Incorrect attempt counters commit even when the response is an error.
- jsonwebtoken 9.0.3 issues/verifies RS256 JWTs using matched RSA keys (minimum 2048 bits), fixed issuer/audience and five-minute access expiry. Access also requires an unrevoked/unexpired durable session, active owned device and non-deleted user on every protected request.
- Refresh tokens contain a random session ID plus 32 random bytes; only a SHA-256 verifier is stored. Rotation is atomic and retains an absolute 30-day family lifetime. Previous access credentials become invalid on rotation.
- A rotated refresh token's reuse revokes its entire family, including a concurrent rotation winner. Clients must serialize refresh requests; a lost rotation response may require reauthentication. No exactly-once network behavior is claimed.
- Request/response bodies, OTPs, signing keys, refresh tokens and connection credentials are excluded from application logs. Errors do not expose provider responses or account existence.
- Maintenance runs each minute while the real backend server is running: expired development deliveries are removed; challenge rows expired for over 24 hours are deleted, preserving enough recent history for hourly quotas.

## Delivery adapters and limitations

Development delivery is refused outside NODE_ENV=development. Real SMS delivery requires OTP_PROVIDER=webhook, an HTTPS SMS_WEBHOOK_URL and SMS_API_KEY. The adapter sends JSON challengeId, phoneE164, code and expiresAt using bearer API-key authorization, rejects redirects and has a five-second timeout. The operator's SMS adapter must implement this contract; no vendor integration or real SMS delivery has been verified. A delivery failure consumes the challenge and returns 503.

Authentication is unavailable unless AUTH_ENABLED=true with valid signing/pepper/provider configuration. There is no insecure fallback. Production secrets and an approved delivery provider must be supplied independently.

Account deletion is currently a tombstone workflow: the phone identifier remains reserved and ciphertext/history retention/purge policy is undecided. Re-registration of tombstoned accounts is not implemented. This is not a claim of complete regulatory erasure. Cursor pagination for older revoked-device history is also pending.

Socket.IO continues rejecting all clients. Authenticated realtime admission, native login/key storage, Signal identity/prekey proofs, contacts/blocks, encrypted message transport, SQLite outbox/sync, receipts and full P1 acceptance are still pending. No message encryption or native/call compatibility is claimed.

## Verification

```text
npm run lint --prefix backend
npm test --prefix backend
npm audit --prefix backend --omit=dev
```

For the real PostgreSQL authentication suite, supply TEST_DATABASE_URL for a dedicated test database and ALLOW_DATABASE_TESTS=1, then run `npm run test:auth --prefix backend`. It creates a previously absent random p1_auth_test_* schema, applies migrations concurrently, tests real HTTP/database behavior and removes only that owned test namespace. It never falls back to the app database. Tests generate signing credentials and capture generated OTPs only in memory; no fixed bypass code or committed secret fixture is used.
