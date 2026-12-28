# 2 km separation alert with hysteresis

**Commit:** eb38668 · **Date:** 2026-12-27 · **Feature:** separation alert (Phase 2 first release)

## What was completed

- `apps/api/src/separation/separation.service.ts`: `SeparationService` computes
  neighbour gaps between ride members using their latest GPS positions
  (haversine distance) and applies separation alert logic with hysteresis.
- `apps/api/src/separation/separation.service.test.ts`: 11 tests covering
  haversine math, gap computation, separation alert timing, alert clearing,
  lost-contact detection, stop pausing, rider ordering, and ride state clearing.
- `apps/api/src/separation/separation.module.ts`: NestJS module wiring
  `SeparationService` with `PrismaModule`.
- `apps/api/src/interfaces/separation-inputs.ts`: TypeScript contracts and
  constants (alert distance 2 km, clear distance 1.5 km, alert duration 20s,
  stale threshold 30s).
- `apps/api/src/app.module.ts`: Registered `SeparationModule` in `AppModule`.
- `apps/api/src/app.module.test.ts`: Updated for `SeparationModule` import.

## How the code works

- `POST /rides/{id}/sync` (from PR #14) persists location points. The
  separation service queries the latest point per rider from `location_points`.
- Riders are sorted by userId (TODO: project onto route geometry for proper
  progress ordering). Gaps between consecutive riders are computed using
  haversine distance.
- `SeparationMonitor` tracks hysteresis state per (ride, rider pair): an alert
  fires only after a gap stays above 2 km for 20s; it clears when the gap drops
  below 1.5 km.
- Positions older than 30s trigger a "lost contact" alert instead of guessing
  a distance.
- Riders on fuel/food stops are excluded from gap evaluation.

## Where it lives

- `apps/api/src/separation/separation.service.ts`
- `apps/api/src/separation/separation.service.test.ts`
- `apps/api/src/separation/separation.module.ts`
- `apps/api/src/separation/separation.module.test.ts`
- `apps/api/src/interfaces/separation-inputs.ts`
- `apps/api/src/app.module.ts` (registered SeparationModule)
- `apps/api/src/app.module.test.ts` (updated)

## Follow-up (not in this commit)

- Project rider positions onto the planned route geometry for proper
  progress-based gap measurement (currently uses straight-line distance).
- Integrate separation alerts with the WebSocket gateway for real-time push
  to riders.
- Persist alert state in the database (currently in-memory only).
