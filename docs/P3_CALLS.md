# P3 — Calls

Status: Not started. Updated 14 December 2026.

A separate development-only LiveKit Docker configuration is available in `infrastructure/livekit/`; it has not yet been tested with a container or mobile clients.

## Scope

F07 covers one-to-one voice/video and group calls, incoming call UI, ringing, accept/decline, controls, and call history. LiveKit, TURN where needed, native incoming-call integrations, and separately reviewed media encryption and key management are required.

## Acceptance and verification

Verify calls between two devices on different networks, including accept/decline/missed states, audio/video controls, TURN, and background or locked-device behavior on real devices. Verify the media encryption design and its implementation.

## Dependencies

Native compatibility and infrastructure proofs remain open. No P3 functionality or tests are claimed yet.
