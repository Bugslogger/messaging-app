# P1 — Private direct chat

Status: Not started; P0 prerequisite checks remain open. Updated 14 December 2026.

## Scope

- F01: phone registration, OTP lifecycle, profile, device identity, session rotation and revocation, and account deletion.
- F02: reviewed client identity keys and prekeys, encrypted direct chat, consent-based contact discovery, and blocking.
- F03: chat list, unread counts, text and replies, receipts, typing, reconnect, pagination, and offline outbox.

## Acceptance and verification

Two registered devices must exchange encrypted text, including offline send, reconnect and restart. The server must see only ciphertext; retries must produce one logical message; receipts and block/privacy rules must be enforced. Automated, security, and native tests must substantiate these behaviors.

## Blockers and next steps

Complete the P0 native build and reviewed cryptography compatibility gates before starting this milestone. No P1 functionality or verification is claimed yet.
