# Mobile scaffold (Expo dev build, EAS)

**Commit:** this commit · **Date:** 2026-12-27 · **Feature:** mobile foundation

## What was completed

- `apps/mobile`: Expo 58 + React Native 0.88 + React 19.3 + TypeScript,
  `@rnmapbox/maps` 10 behind our own `RideMap` component (plan: Mapbox
  Navigation SDK behind our own RN module). Targets EAS cloud builds —
  this machine has no Android SDK.
- `RideMap`: sets the public token, centres a `Camera` and rider
  `PointAnnotation` on the latest fix. No token → coordinates as text.
- Offline queue logic (`src/utils/offlineQueue.ts`): enqueue dedupes by
  (ride, rider, seq) so replays after network loss cannot duplicate
  points; `takeBatch` slices the oldest sync batch. Pure functions —
  the SQLite persistence layer plugs in behind this shape next.
- `app.json` (bundle id `com.ridecom.app`, `@rnmapbox/maps` plugin),
  `eas.json` (development/preview/production profiles carrying the
  `MAPBOX_DOWNLOADS_TOKEN` build secret by reference), `.env.example`
  splitting the public `pk` token (`EXPO_PUBLIC_…`) from the secret
  downloads token (build-time only, never bundled).
- User-side gates cleared first: Mapbox account + payment method, three
  tokens created (spectator `pk`, mobile `pk`, downloads `sk`), usage
  alerts set. For 3 riders every Mapbox free tier covers usage with
  wide headroom (Navigation metered: 100 MAU / 1,000 trips free).

## How the code works

- Token flow: public `pk` token reaches the client via
  `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN`; the secret `sk` token is referenced
  in `eas.json` profiles as `$MAPBOX_DOWNLOADS_TOKEN` so EAS injects it
  at build time — it never enters the bundle or the repo.
- React is pinned to 19.3.1 to match the monorepo's hoisted copy;
  a mismatched 19.3.0 silently broke hooks in tests (duplicate React).
- `expo config` validates `app.json`; unit tests mock
  `react-native`/`@rnmapbox/maps` (native build verification needs an
  EAS login + device — pending user action, see below).

## Where it lives

- `apps/mobile/App.tsx`, `index.ts`, `app.json`, `eas.json`, `assets/`
- `apps/mobile/src/components/RideMap.tsx`
- `apps/mobile/src/utils/offlineQueue.ts`, `src/interfaces/offline.ts`
- `UTILS.md` regenerated (mobile utils tracked)

## EAS project linked (same day)

- User logged in via `eas-cli login` (account `prajwalrao2003`).
- `eas build:configure` created `@prajwalrao2003/ride-com`; `projectId`
  recorded in `app.json` `extra.eas`.
- Tokens placed in gitignored `.env` files (spectator + mobile);
  downloads `sk` token set as EAS env secret `MAPBOX_DOWNLOADS_TOKEN`
  (visibility secret, all environments) from the local `.env` value —
  never printed, never committed.
- Remaining: first development build on a device (next step).

## First EAS build attempts (same day)

- Added `expo-dev-client` (development builds require it) and
  `apps/mobile/.easignore` (excludes local `.env` from build uploads —
  secrets travel via EAS env vars only).
- Two development builds ran; both failed in Gradle resolving Expo
  Maven modules with HTTP 429 (Maven Central rate limiting; EAS status
  page flagged degraded dependency downloads). Not a code, token or
  config error — retry when upstream recovers.
- Local build workaround (no sudo): Temurin JDK 17 + Android SDK 36
  installed user-space under `~/.local/toolchain-ridecom` (persistent;
  `/tmp` does not survive restarts). `expo prebuild` generated
  `android/` (gitignored); android/ios scripts now use
  `expo run:android|ios`.
- Downloads token bug found by the local build: the original `sk`
  token returned 401 from Mapbox Maven despite `DOWNLOADS:READ` shown
  in console (stale/wrong token in `.env`). A fresh token works (200);
  EAS secret re-set from `.env`. Lesson: verify tokens against the
  Maven endpoint before debugging scopes.
- **Local debug APK built successfully (9m 22s)**: bypasses the EAS
  Maven 429 incident entirely. Install: `adb install -r` the APK or
  transfer it to the phone.

## Offline-navigation prototype, code side (same day)

- `src/utils/offlineCorridor.ts`: route points → padded bounding box
  (default 2 km padding, equirectangular approximation) in Mapbox
  NE/SW order. Pure and unit-tested incl. empty-route rejection.
- `src/maps/offlinePacks.ts`: wraps `Mapbox.offlineManager.createPack`
  (street style, zoom 10–16, progress callback), token-required.
- App shell gains a "Download offline area" button wired to both,
  anchored on the latest queued fix (fallback: Bengaluru centre until
  GPS exists). JS-only change — reaches the installed debug APK via
  Metro reload, no native rebuild. On-device pack download under
  airplane mode remains the pending manual verification (user deferred
  phone testing; Metro LAN reachability from the phone also pending —
  tunnel mode is the fallback).
