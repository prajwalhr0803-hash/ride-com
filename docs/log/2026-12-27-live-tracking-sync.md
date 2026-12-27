# Live tracking sync endpoint (POST /rides/{id}/sync)

**Commit:** pending · **Date:** 2026-12-27 · **Feature:** live tracking (Phase 2 first release)

## What was completed

- `apps/api/prisma/schema.prisma`: added `Session` model (token hash + expiry + user relation) and `sessions` relation on `User`; migration `20261227202101_add_session` created and applied.
- `apps/api/src/auth/auth.service.ts`: `loginGoogle` now persists the session token hash + expiry; added `validateSession(accessToken)` to look up and validate a session (rejects unknown or expired tokens).
- `apps/api/src/auth/auth.guard.ts`: NestJS Bearer-token guard — extracts `Authorization: Bearer <token>`, validates via `AuthService.validateSession`, sets `request.user`.
- `apps/api/src/interfaces/sync-inputs.ts`: `SyncRideInput` (batched `QueuedLocationPoint[]`) and `SyncRideOutput` (`{ stored, skipped }`) contracts.
- `apps/api/src/sync/sync.service.ts`: `POST /rides/{id}/sync` logic — verifies ride exists and user is a member, then inserts each point with `$queryRawUnsafe` (PostGIS `ST_MakePoint`) keyed by (ride, user, seq) for idempotent replays; skips duplicates.
- `apps/api/src/sync/sync.controller.ts`: `POST /rides/{id}/sync` with `@UseGuards(AuthGuard)`; passes authenticated `request.user.id` to the service.
- `apps/api/src/sync/sync.module.ts`: wires `PrismaModule`, `AuthModule`, `SyncController`, `SyncService`; registered in `AppModule`.
- Tests: `sync.service.test.ts` (5 tests), `sync.controller.test.ts`, `sync.module.test.ts`, `auth.guard.test.ts` (4 tests), updated `auth.service.test.ts` (session create + validateSession), `app.module.test.ts` (SyncModule import).

## How the code works

- Mobile client batches location points from its SQLite `QueueStore` and POSTs them to `/rides/{id}/sync` with a Bearer session token (from login).
- The guard validates the session token; the service checks ride membership; each point is inserted only if no existing row matches (ride_id, user_id, seq), making replays after network loss idempotent.
- `$queryRawUnsafe` is used for inserts because Prisma does not generate `create()` for the `Unsupported("geometry(...)")` position field — matching the existing `$queryRaw` pattern in `shares.service.ts`.

## Where it lives

- `apps/api/src/sync/sync.service.ts`
- `apps/api/src/sync/sync.controller.ts`
- `apps/api/src/sync/sync.module.ts`
- `apps/api/src/sync/sync.service.test.ts`
- `apps/api/src/sync/sync.controller.test.ts`
- `apps/api/src/sync/sync.module.test.ts`
- `apps/api/src/auth/auth.guard.ts`
- `apps/api/src/auth/auth.guard.test.ts`
- `apps/api/src/auth/auth.service.ts` (session persistence + validateSession)
- `apps/api/src/interfaces/sync-inputs.ts`
- `apps/api/prisma/schema.prisma` + `prisma/migrations/20261227202101_add_session/`

## Setup needed

- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `apps/api/.env` (already done by user)
- Database running (infra docker-compose — already done by user)

## Follow-up (not in this commit)

- WebSocket live tracking (real-time position push alongside HTTPS sync)
- Guard existing ride/sync/share endpoints with the AuthGuard
- Session revocation / logout endpoint
- Automatic session expiry cleanup
