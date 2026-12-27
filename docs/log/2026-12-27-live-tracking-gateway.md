# WebSocket live tracking gateway

**Commit:** 2adc4ac · **Date:** 2026-12-27 · **Feature:** live tracking (Phase 2 first release)

## What was completed

- `apps/api/src/live-tracking/live-tracking.gateway.ts`: `LiveTrackingGateway` WebSocket gateway
  with session-token auth via handshake `auth.token`. Clients join a ride room with `join-ride`
  and broadcast real-time position updates with `position`, which are forwarded to other ride
  members.
- `apps/api/src/live-tracking/live-tracking.module.ts`: `LiveTrackingModule` registering the
  gateway, imported by `AppModule`.
- `apps/api/src/main.ts`: Socket.IO `IoAdapter` registered via `app.useWebSocketAdapter()`.
- `apps/api/src/live-tracking/live-tracking.gateway.test.ts`: 6 tests covering auth rejection
  (no token, invalid token), valid token auth, ride room join, position broadcast, and
  unauthenticated position disconnect.
- `apps/api/src/live-tracking/live-tracking.module.test.ts`: module declares the gateway.
- `apps/api/src/app.module.test.ts`: updated for `LiveTrackingModule` import.
- `apps/api/src/main.test.ts`: updated to mock `IoAdapter`.

## How the code works

- The mobile client connects to the WebSocket with `auth: { token: <sessionToken> }` in the
  handshake. The gateway validates the token via `AuthService.validateSession` (same session
  table used by login and the HTTPS sync endpoint).
- After auth, the client emits `join-ride` with a ride ID to join that ride's Socket.IO room.
- When the client emits `position` with `{ rideId, lat, lng, ... }`, the gateway broadcasts it
  to all other sockets in the ride room via `server.to(rideId).emit("position", ...)`.
- HTTPS sync (`POST /rides/{id}/sync`, PR #14) persists points for offline replay; the WebSocket
  gateway is the low-latency real-time path while connected.

## Where it lives

- `apps/api/src/live-tracking/live-tracking.gateway.ts`
- `apps/api/src/live-tracking/live-tracking.gateway.test.ts`
- `apps/api/src/live-tracking/live-tracking.module.ts`
- `apps/api/src/live-tracking/live-tracking.module.test.ts`
- `apps/api/src/main.ts` (IoAdapter wiring)
- `apps/api/src/app.module.ts` (LiveTrackingModule import)
- `apps/api/package.json` (adds `@nestjs/websockets`, `@nestjs/platform-socket.io`,
  `socket.io`, `@types/socket.io`)

## Follow-up (not in this commit)

- Presence tracking (who's in a ride room)
- Reconnection resume (re-send last N points on reconnect)
- Heartbeat / ping-pong for connection health
