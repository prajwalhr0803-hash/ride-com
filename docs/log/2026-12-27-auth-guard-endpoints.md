# Auth guard on ride and share endpoints

**Commit:** 7c2eb4a · **Date:** 2026-12-27 · **Feature:** auth (Phase 2 first release)

## What was completed

- `apps/api/src/rides/rides.controller.ts`: `POST /rides` and `POST /rides/:id/join`
  now require a Bearer session token via `@UseGuards(AuthGuard)`; the authenticated
  user's ID (`request.user.id`) is used as `creatorId`/`userId` instead of trusting
  the body. `GET /rides/:id` remains a public read.
- `apps/api/src/shares/shares.controller.ts`: `POST /rides/:id/shares` and
  `DELETE /shares/:id` now require a Bearer session token; the authenticated user's
  ID is used as `userId` for creating shares. `GET /watch/:token` remains public
  (anyone with the spectator link can view).
- `apps/api/src/auth/auth.guard.ts`: NestJS guard that extracts
  `Authorization: Bearer <token>`, validates via `AuthService.validateSession`, and
  sets `request.user`. Rejects missing/non-Bearer/unknown/expired tokens with
  401 Unauthorized.
- Tests: updated `rides.controller.test.ts` and `shares.controller.test.ts` to pass
  the authenticated request; added `auth.guard.test.ts` (4 tests: valid token, no
  header, non-Bearer header, invalid token).

## How the code works

- The client logs in via `POST /auth/google` (PR #13) and receives an `accessToken`.
- On subsequent requests, the client sends `Authorization: Bearer <accessToken>`.
- `AuthGuard.canActivate` reads the header, hashes the token, looks it up in the
  `sessions` table (created in PR #14), checks expiry, and attaches the user to the
  request.
- Rides/shares controllers receive the authenticated user and use their ID for
  mutating operations, so a user can only create rides/shares as themselves.

## Where it lives

- `apps/api/src/rides/rides.controller.ts`
- `apps/api/src/shares/shares.controller.ts`
- `apps/api/src/auth/auth.guard.ts`
- `apps/api/src/rides/rides.controller.test.ts`
- `apps/api/src/shares/shares.controller.test.ts`
- `apps/api/src/auth/auth.guard.test.ts`

## Follow-up (not in this commit)

- WebSocket live tracking for real-time position push alongside HTTPS sync
- Session revocation / logout endpoint
- Automatic session expiry cleanup
