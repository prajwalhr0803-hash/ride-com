# Spotify / YouTube Music integration via Android system controls

**Commit:** this commit · **Date:** 2026-12-29 · **Feature:** Spotify music controls + jam link sharing

## What was completed

- Wired SpotifyMusicCard media control buttons (previous / play-pause / next) to `onMediaPlayPause`, `onMediaNext`, `onMediaPrevious` callbacks from `useApp`
- Added "Share jam link" button to ActionButtons, wired to `onShareJamLink` → `handleShareJamLink` → `openSpotifyJamLink` (native Spotify app via `Linking.openURL`, no Spotify API)
- Media play/pause/next/previous use Android system media key intents via `expo-linking.sendIntent` (`MEDIA_PLAY_PAUSE`, `MEDIA_NEXT`, `MEDIA_PREVIOUS`), controlling whatever media session is active
- Wired callbacks through App → MainView → SpotifyMusicCard / ActionButtons
- Added `SpotifyMusicCard.test.tsx` covering media control press wiring
- Added `SpotifyMusicCard.styles.ts` + `SpotifyMusicCard.styles.test.ts` (extracted styles from card component)
- Added "Share" icon to Icon component
- Fixed pre-existing bugs surfaced by tests now running: `setNavigationMessage` state, `onMessage` passed to `useNavigationRoute`, `plannedRoute` passed to `RideNavigationPanel`, `RideMapChrome` null routePlan guard, `assignStopLetters` null-stops guard
- All gates pass: lint, typecheck, check:tests, utils:tracker:check, git diff --check
- Device ZN522597L7 not currently connected via adb; APK build/install deferred

## How the code works

`useApp` exposes `handleMediaPlayPause`/`handleMediaNext`/`handleMediaPrevious` which call `mediaPlayPause`/`mediaNext`/`mediaPrevious` in `src/utils/mediaControls.ts`. Those send Android media key intents via `expo-linking.sendIntent` — no Spotify or YouTube Music API is called, per the feasibility plan. `handleShareJamLink` calls `openSpotifyJamLink` which uses `Linking.openURL` to hand a Spotify Jam link to the native Spotify app. `App` passes these handlers to `MainView`, which passes them to `SpotifyMusicCard` (media buttons) and `ActionButtons` (share jam link button).

## Where it lives

- `apps/mobile/App.tsx` — passes `handleShareJamLink` to `MainView`
- `apps/mobile/src/components/MainView.tsx` — receives and forwards media callbacks + shareJamLink; renders `RideNavigationPanel`
- `apps/mobile/src/components/SpotifyMusicCard.tsx` — media control buttons wired to callbacks
- `apps/mobile/src/components/SpotifyMusicCard.styles.ts` — extracted styles
- `apps/mobile/src/components/ActionButtons.tsx` — "Share jam link" button
- `apps/mobile/src/components/Icon.tsx` — added "Share" icon
- `apps/mobile/src/app/useApp.ts` — `handleShareJamLink`, media handlers (already existed)
- `apps/mobile/src/utils/mediaControls.ts` — Android media intents + Jam link (already existed)
- `apps/mobile/src/components/SpotifyMusicCard.test.tsx` — media wiring tests
- `apps/mobile/src/components/SpotifyMusicCard.styles.test.ts` — styles test
- `apps/mobile/App.test.tsx`, `MainView.test.tsx`, `ActionButtons.test.tsx` — updated mocks and props
