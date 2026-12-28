# Pullover button endpoint with WebSocket broadcast

**Commit:** db0da6a · **Date:** 2026-12-27 · **Feature:** pullover (Phase 2 first release)

## What was completed

- `apps/api/src/pullover/pullover.controller.ts`: `POST /rides/{id}/pullover`
  endpoint with `@UseGuards(AuthGuard)` — requires a Bearer session token.
  The authenticated rider triggers a pullover event for a ride they're a
  member of.
- `apps/api/src/pullover/pullover.service.ts`: `PulloverService` verifies
  ride membership, persists a `ride_event` of type `pullover` with the
  rider's GPS coordinates and telemetry, then broadcasts a `pullover`
  WebSocket event to all ride members via the `LiveTrackingGateway`.
- `apps/api/src/pullover/pullover.module.ts`: `PulloverModule` wiring
  `PrismaModule` and `LiveTrackingModule`.
- `apps/api/src/interfaces/pullover-inputs.ts`: `PulloverInput`,
  `PulloverOutput`, and `PulloverEvent` TypeScript contracts.
- `apps/api/src/pullover/pullover.service.test.ts`: 4 tests covering
  successful pullover, missing ride, non-member user, and missing user.
- `apps/api/src/pullover/pullover.controller.test.ts`: 1 test covering
  delegation to `PulloverService` with the authenticated user ID.
- `apps/api/src/app.module.ts`: Registered `PulloverModule` in `AppModule`.
- `apps/api/src/app.module.test.ts`: Updated for `PulloverModule` import.

## How the code works

- The mobile client completes Google OAuth 2.0 PKCE (PR #13) and POSTs to
  `POST /rides/{id}/pullover` with a Bearer session token and the rider's
  GPS coordinates.
- `AuthGuard` validates the session token (PR #15).
- `PulloverService` verifies the ride exists and the user is a member,
  then persists the pullover as a `ride_event` with the GPS payload.
- The pullover event is broadcast to all ride members via WebSocket using
  the `LiveTrackingGateway` (PR #16), so all riders see the pullover pin
  in real time.

## Where it lives

- `apps/api/src/pullover/pullover.controller.ts`
- `apps/api/src/pullover/pullover.service.ts`
- `apps/api/src/pullover/pullover.module.ts`
- `apps/api/src/pullover/pullover.service.test.ts`
- `apps/api/src/pullover/pullover.controller.test.ts`
- `apps/api/src/pullover/pullover.module.test.ts`
- `apps/api/src/interfaces/pullover-inputs.ts`
- `apps/api/src/app.module.ts` (registered PulloverModule)
- `apps/api/src/app.module.test.ts` (updated)

## Follow-up (not in this commit)

- Mobile app pullover button UI (Expo)
- SOS feature (next in Phase 2 build order)
