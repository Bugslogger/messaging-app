# Architecture and reference inspection

## Binding choices

The recorded specification baseline is React Native CLI/JavaScript, React Navigation, Redux Toolkit, React Redux, TanStack Query, Axios, Formik/Yup, SQLite, Keychain/Keystore, Node.js/Express, Sequelize/PostgreSQL, Socket.IO, Redis/BullMQ, S3-compatible storage, Docker/Nginx, LiveKit, OpenAPI, Jest/Supertest, Winston/Morgan, and Prometheus/Grafana. The user supplied specification version 1.0 (14 December 2026), restored verbatim to root CODEX_SPEC.md on 15 December 2026. Sections 2, 11 and 12 govern compatibility, infrastructure and milestone acceptance; native/security claims still require actual evidence.

The existing backend is CommonJS, so the new backend keeps CommonJS consistently. The existing `react-app/` is preserved and remains a later web client.

## Reference repositories inspected

| Reference | Branch/path | Inspected commit | License result | Conventions used |
|---|---|---|---|---|
| `https://github.com/Bugslogger/nodejs-file-structure` | `main` | `6ef18bee4da127def4a66335578fcb1bc3d2e92e` | No LICENSE file present; no source copied | `app.js`/`server.js`, CommonJS MVC layers, config/controllers/middleware/models/routes/utils/websocket |
| `https://github.com/Bugslogger/react-file-structure` | `2026/react-tailwind` | `770ffc0da970b90a04e28547916baf10bf1cddc5` | No LICENSE file present; no source copied | `src/api`, `redux`, `routes`, `hooks`, `utils`, `components`, `view`, Webpack/Tailwind conventions |

Inspection was performed from clean shallow clones on 14 December 2026. The references contain an in-memory `Map` auth/session approach and browser-oriented web dependencies; those are not copied into production messaging behavior because the specification explicitly requires durable sessions and a native mobile client.

## P0 prerequisite result

Passed: Node.js `v20.20.2`, npm `10.8.2`, Java `21.0.7`, Android SDK/ADB available, Docker CLI available.

These prerequisite results are historical, not the current host inventory. Native Android/iOS projects now exist. Current verification and blockers are recorded in IMPLEMENTATION_STATUS.md: Docker is running, but this host resolves Java 8, no standard Android SDK location was found, and Xcode is unavailable on Windows. Reviewed encryption/storage/call bindings and native builds remain unverified. Native messaging/call compatibility remains unverified. P1 backend auth was subsequently authorized and implemented as described in ADR 0003.
