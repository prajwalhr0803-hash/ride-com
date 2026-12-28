# Wire device GPS into the mobile shell

**Commit:** b6b7b1d · **Date:** 2026-12-28 · **Feature:** live GPS on mobile (Phase 3 enabler)

## What was completed

- `apps/mobile/App.tsx`: Start/Stop tracking button wired to the existing
  `LocationTracker` + SQLite `QueueStore`. Each GPS fix updates the map marker,
  shows `Latest fix: lat, lng (±accuracy m)`, and bumps the queued-positions
  count. Store/tracker are created lazily on first tap; tracking stops on
  unmount. Offline-area download now anchors on the latest real fix instead
  of the Bengaluru fallback.
- `apps/mobile/src/location/locationTracker.ts`: new optional `onFix`
  callback in `TrackingOptions`, invoked with each queued point.
- `apps/mobile/src/location/expoLocationProvider.ts`: adapts `expo-location`
  to the tracker’s provider shape (permission status + watch subscription,
  mapping nullable accuracy to 0).
- `apps/mobile/app.json`: added the `expo-location` config plugin so native
  builds declare location permissions.
- Tests: tracker `onFix`, provider mapping, and App start-tracking flow
  (mocked store + provider showing latest fix and queue count).

## How the code works

- Tapping **Start tracking** requests foreground location permission via
  `LocationTracker.start()`. Granted fixes are enqueued in SQLite (5 s
  cadence) and pushed to state via `onFix`, moving the rider marker.
- shortcut: placeholder `local-ride`/`local-user` ids until the login and
  ride screens land; replace with the session user and active ride id then.

## Where it lives

- `apps/mobile/App.tsx`
- `apps/mobile/src/location/locationTracker.ts`
- `apps/mobile/src/location/expoLocationProvider.ts`
- Tests beside each file; `apps/mobile/App.test.tsx` updated.

## Follow-up (not in this commit)

- Rebuild the dev APK (config-plugin change) and verify the permission
  prompt + live marker on device.
- Login and ride screens replacing the placeholder ids; sync queued points
  to `POST /rides/{id}/sync` once a ride is active.
- Pullover/SOS/stops buttons on the mobile shell.
