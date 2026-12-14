# LiveKit local Docker setup

This separate Compose project runs LiveKit Server v1.14.0 for local development. It uses the optional `livekit` profile and exposes signaling (7880/TCP), ICE TCP (7881), and ICE UDP (7882) on loopback only. It does not start PostgreSQL, Redis, or MinIO.

From PowerShell, in this directory:

```powershell
Copy-Item .env.example .env
# Edit .env: set LIVEKIT_API_KEY and a random LIVEKIT_API_SECRET of at least 32 characters.
docker compose --profile livekit up -d
docker compose --profile livekit logs -f livekit
```

From the repository root, the equivalent start command is:

```powershell
docker compose --env-file infrastructure/livekit/.env -f infrastructure/livekit/docker-compose.yml --profile livekit up -d
```

The local server URL is `ws://127.0.0.1:7880`. Stop this separate project from this directory with `docker compose --profile livekit down` (the `.env` file must still be present). For local backend integration, use the same key and secret in the backend's ignored `.env`; never put the secret in the mobile app.

This configuration advertises `127.0.0.1` and binds host ports to loopback. It is intended for clients on the Docker host; physical phones cannot connect to it as-is, and Android emulator media connectivity and Docker Desktop NAT require separate verification. Do not expose it to other networks or use it for production. Production requires TLS, proper network and ICE/TURN configuration, secret management, and authorized, short-lived backend-issued room tokens. The app has not yet integrated LiveKit or verified media end-to-end encryption.

References: [LiveKit local development](https://docs.livekit.io/transport/self-hosting/local/), [ports](https://docs.livekit.io/transport/self-hosting/ports-firewall/), and [deployment](https://docs.livekit.io/transport/self-hosting/deployment/).
