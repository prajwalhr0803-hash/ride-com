# Background location tracker queued to SQLite store

**Commit:** 66dbe98 · **Date:** 2026-12-27 · **Feature:** background tracking (phase-1 prototype)

## What was completed

- `src/location/locationTracker.ts`: `LocationTracker` watches location via `expo-location` and enqueues each fix as a `QueuedPoint` into the SQLite-backed `QueueStore` (PR #10). Keyed by (ride, rider, seq) so replays after network loss cannot duplicate points.
- `start()`: requests foreground location permission, then watches position at a 5 s offline cadence; returns the permission status and does not re-watch while already running.
- `stop()`: removes the location subscription; safe to call when never started.
- `queuedCount()`: delegates to `QueueStore.count()`.
- `src/location/locationTracker.test.ts`: 7 tests covering grant/deny, fix enqueueing (shape + sequencing), stop/remove-subscription, idempotent start, and count delegation.

## How the code works

- The tracker wraps a `LocationProvider` interface (expo-location surface) and a `QueueStore`, so the native module is easy to mock in tests and swap later.
- Each fix becomes a `QueuedPoint` matching the shared `LocationPoint` contract (`rideId`, `userId`, `recordedAt`, `seq`, `lat`, `lng`, `speedMs`, `headingDeg`, `accuracyM`, `batteryPct`), with `batteryPct` defaulting to -1 when a battery provider isn't supplied.
- `QueueStore` uses `INSERT OR IGNORE` keyed on the composite primary key, so repeated fixes never duplicate; `takeBatch` (from the store) slices the oldest sync batch for HTTPS replay on reconnect.

## Where it lives

- `apps/mobile/src/location/locationTracker.ts`
- `apps/mobile/src/location/locationTracker.test.ts`
- Depends on `apps/mobile/src/utils/offlineStore.ts` (`QueueStore`) and `apps/mobile/src/interfaces/offline.ts` (`QueuedPoint`)
- `apps/mobile/package.json` adds `expo-location` ^58.0.4

## Follow-up (not in this commit)

- App wiring: `expo-location` permission in `app.json`, a start/stop UI, and background location mode (foreground service) so tracking survives the app being backgrounded.
- Wire `QueueStore.takeBatch` into the HTTPS sync path (`POST /rides/{id}/sync`) once the API endpoint exists.
