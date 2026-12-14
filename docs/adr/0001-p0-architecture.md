# ADR 0001: P0 architecture baseline

## Decision

Use the supplied Node.js reference's CommonJS layered structure for the backend and the supplied React reference's `src` conventions for the JavaScript mobile scaffold. Keep `app.js` responsible for Express configuration and `server.js` responsible for HTTP/Socket.IO lifecycle.

## Rationale

This preserves existing repository conventions while meeting the specification's separation of routes, controllers, services, persistence, websocket events and mobile state/data layers. No reference source was copied because both repositories lack an explicit license file.

## Consequences

P1 work must add durable PostgreSQL/Sequelize behavior and reviewed native cryptography; the current scaffold deliberately does not make security or platform claims.
