# Architecture and reference inspection

## Binding choices

The implementation follows `CODEX_SPEC.md`: React Native CLI/JavaScript, React Navigation, Redux Toolkit, React Redux, TanStack Query, Axios, Formik/Yup, SQLite, Keychain/Keystore, Node.js/Express, Sequelize/PostgreSQL, Socket.IO, Redis/BullMQ, S3-compatible storage, Docker/Nginx, LiveKit, OpenAPI, Jest/Supertest, Winston/Morgan, and Prometheus/Grafana.

The existing backend is CommonJS, so the new backend keeps CommonJS consistently. The existing `react-app/` is preserved and remains a later web client.

## Reference repositories inspected

| Reference | Branch/path | Inspected commit | License result | Conventions used |
|---|---|---|---|---|
| `https://github.com/Bugslogger/nodejs-file-structure` | `main` | `6ef18bee4da127def4a66335578fcb1bc3d2e92e` | No LICENSE file present; no source copied | `app.js`/`server.js`, CommonJS MVC layers, config/controllers/middleware/models/routes/utils/websocket |
| `https://github.com/Bugslogger/react-file-structure` | `2026/react-tailwind` | `770ffc0da970b90a04e28547916baf10bf1cddc5` | No LICENSE file present; no source copied | `src/api`, `redux`, `routes`, `hooks`, `utils`, `components`, `view`, Webpack/Tailwind conventions |

Inspection was performed from clean shallow clones on 14 December 2026. The references contain an in-memory `Map` auth/session approach and browser-oriented web dependencies; those are not copied into production messaging behavior because the specification explicitly requires durable sessions and a native mobile client.

## P0 prerequisite result

Passed: Node.js `v20.20.2`, npm `10.8.2`, Java `21.0.7`, Android SDK/ADB available, Docker CLI available.

Blocked: Docker daemon was unavailable during the check; Xcode is unavailable on the Windows host; no React Native CLI/native project or verified Signal/LiveKit native bindings are present. P1 is therefore not started.
