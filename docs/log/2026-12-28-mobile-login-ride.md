# Mobile login, ride setup, sync and pullover

**Commit:** df301e9 · **Date:** 2026-12-28 · **Feature:** mobile login/ride screens (Phase 3)

## What was completed

- `apps/mobile/src/api/apiClient.ts`: typed client for `POST /auth/google`,
  `POST /rides`, `POST /rides/{id}/join`, `POST /rides/{id}/sync` (strips
  ride/user ids from queued points) and `POST /rides/{id}/pullover`.
  Base URL from `EXPO_PUBLIC_API_URL` (default `http://localhost:3000`).
- `apps/mobile/src/components/LoginView.tsx`: login screen with a
  **Sign in with Google** button (OAuth 2.0 PKCE via expo-auth-session;
  `src/auth/useGoogleIdToken.ts` exchanges the flow result for an ID token,
  using `EXPO_PUBLIC_GOOGLE_CLIENT_ID` — the same public client id the API
  verifies against its `GOOGLE_CLIENT_ID`).
- `apps/mobile/src/components/RideSetupView.tsx`: create a ride with a join
  code (caller becomes lead) or join an existing ride by id.
- `apps/mobile/App.tsx`: three-step shell (login → ride setup → ride).
  The placeholder `local-ride`/`local-user` ids are gone: the GPS tracker
  is created with the real session user id and active ride id.
  - **Sync queued positions**: reads the SQLite queue, POSTs points to
    `/sync`, clears them only on success (failures stay queued for retry).
  - **Pull over**: sends the latest GPS fix to `/pullover`.
- `apps/mobile/.env.example`: documents `EXPO_PUBLIC_API_URL` incl. the
  `adb reverse tcp:3000` phone setup.
- Tests: API client (headers, bodies, point mapping, error), both new
  views, and full App flow (login → create ride → track → sync → pullover).

## How the code works

- Login exchanges the ID token for a Bearer session token; ride creation
  returns the ride id. Only then is `LocationTracker` constructed, with
  those real ids, so queued points carry the server-side identity.
- Sync deliberately reads `store.all()` first and deletes via
  `takeBatch` only after the server confirms, so a failed request never
  loses offline points.

## Where it lives

- `apps/mobile/src/api/apiClient.ts`
- `apps/mobile/src/components/LoginView.tsx`
- `apps/mobile/src/components/RideSetupView.tsx`
- `apps/mobile/App.tsx`
- Tests beside each file; `apps/mobile/App.test.tsx` updated.

## Follow-up (not in this commit)

- On-device Google sign-in verification: the OAuth redirect URI
  (`ridecom://…`) must be registered for the Google client, and the dev
  APK needs a rebuild for the new auth/web-browser native modules.
  If `redirect_uri_mismatch` appears, register the redirect in Google
  Cloud Console or switch to an Android client id + native sign-in.
- Persist the session in secure storage instead of memory.
- SOS endpoint + hold-to-trigger mobile button (no API exists yet).
- Mobile stops UI on top of the stops API.
- On-device verification: API server must run with
  `adb reverse tcp:3000 tcp:3000` for phone testing.
