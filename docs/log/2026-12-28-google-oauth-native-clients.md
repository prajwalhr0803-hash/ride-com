# Google OAuth native client IDs

**Commit:** uncommitted changes · **Date:** 2026-12-28 · **Feature:** fix Android Google sign-in

## What was completed

- Mobile sign-in now uses a platform-specific OAuth client ID instead of
  sending a Web client ID with the Android app's custom redirect URI.
- The API verifies Web, Android, and iOS client audiences when configured.
- The mobile environment example documents the native client IDs and Android
  signing-certificate requirement.
- The login screen explains that the platform client ID belongs in the mobile
  environment when sign-in is not configured.
- The Android app registers its package name as a deep-link scheme so the
  Google AuthSession callback returns from the browser to the app.

## How the code works

- `useGoogleIdToken` gives Expo AuthSession the Web, Android, and iOS IDs.
  AuthSession selects the matching ID for the running platform, and the login
  button stays unavailable until that platform's ID is configured.
- On Android, AuthSession redirects to `<applicationId>:/oauthredirect`.
  `app.json` must register the application ID as a URI scheme; otherwise Google
  can finish sign-in in Chrome without Android reopening the app. Google also
  requires its Android client's **Enable custom URI scheme** advanced setting
  for this flow, which Google marks as not recommended for Android.
- The API passes all configured client IDs as allowed audiences to Google's
  ID-token verifier. The API can start with only the native ID when the app is
  configured for native-only sign-in.
- The Web client is used for browser sign-in; Android native sign-in does not
  need a separate Web client if only the Android app is being used.
- Create an Android OAuth client in Google Cloud Console for package
  `com.ridecom.app`, register the SHA-1 signing fingerprints for each build
  type, set its ID as `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` in the mobile
  environment, and add the same ID as `GOOGLE_ANDROID_CLIENT_ID` in the
  gitignored API environment. Configure the matching iOS client ID before
  using Google sign-in on iOS.

## Where it lives

- `apps/mobile/src/auth/useGoogleIdToken.ts` and its test
- `apps/mobile/app.json` (Android callback scheme)
- `apps/mobile/src/components/LoginView.tsx` and its test
- `apps/mobile/App.tsx`
- `apps/mobile/.env.example`
- `apps/api/src/auth/auth.service.ts` and its test
