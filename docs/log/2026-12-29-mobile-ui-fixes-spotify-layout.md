# Mobile UI fixes — Spotify layout, navigation layout, add-stops visibility

**Commit:** this commit · **Date:** 2026-12-29 · **Feature:** Mobile UI/UX fixes

## What was completed

- Fixed Spotify connect — `onSpotifyConnect` now opens the native Spotify app via `spotify://` deep link (no Spotify API used), instead of only setting connection state
- Replaced "Connecting to Spotify…" text with an animated progress bar (continuous pulse) during connecting state
- Fixed bottom overlap — SpotifyMusicCard and ActionButtons are now stacked in a flex column at the bottom of the screen instead of both being absolutely positioned at bottom (they previously overlapped)
- Fixed navigation layout mess — RideNavigationPanel is now positioned absolutely at the bottom area (above the Spotify/ActionButtons stack) during active navigation, route preview, and planning, instead of flowing at the top of the content where it overlapped with the map and other overlays
- Ride banner (navigation message) repositioned below the status bar area instead of overlapping the navigation panel
- Made DestinationSearch (add-stops UI) available both before ride and during ride — removed the `!navigationActive` restriction so it always renders when not hidden
- All gates pass: lint, typecheck, check:tests, utils:tracker:check, git diff --check
- 220 mobile tests pass (only pre-existing RideMap.styles.test.ts minWidth:72 failure untouched)
- APK rebuilt and installed on device ZN522597L7

## How the code works

**SpotifyMusicCard:** When `connectionState === "connecting"`, an animated progress bar (Animated.loop with Animated.timing) pulses continuously alongside a small "Connecting…" label, replacing the static text. The `onConnect` callback now opens `spotify://` via `Linking.openURL` so the user can complete the connection in the native Spotify app.

**Bottom layout:** SpotifyMusicCard container and ActionButtons container no longer use `position: "absolute"` with hardcoded `bottom` values. They're wrapped in a `bottomStack` View (`position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "column", gap: spacing[3]`) so they stack cleanly without overlap.

**Navigation layout:** RideNavigationPanel is wrapped in an absolutely positioned View at `bottom: bottomStackHeight + spacing[3]` and rendered when `navigationActive || plannedRoute || planning`, keeping it above the bottom stack and below the map controls during navigation.

**Add stops UI:** RideMap now renders DestinationSearch whenever `hideSearch` is false (previously restricted to `!navigationActive || stopMode`), so the search/add-stops card is visible before and during rides.

## Where it lives

- `apps/mobile/App.tsx` — wraps `handleShareJamLink` for `onShareJamLink` prop
- `apps/mobile/src/app/useApp.ts` — `onSpotifyConnect` opens `spotify://`
- `apps/mobile/src/components/MainView.tsx` — bottomStack wrapper, RideNavigationPanel positioning, ride banner positioning
- `apps/mobile/src/components/MainView.styles.ts` — `navigationPanel`, `bottomStack` styles
- `apps/mobile/src/components/SpotifyMusicCard.tsx` — animated progress bar, removed absolute bottom positioning
- `apps/mobile/src/components/SpotifyMusicCard.styles.ts` — `connectingContainer`, `connectingBar`, `connectingBarFill`, `connectingText` styles; removed `position: absolute` from container
- `apps/mobile/src/components/ActionButtons.tsx` — removed absolute positioning and `useSafeAreaInsets`
- `apps/mobile/src/components/RideMap.tsx` — DestinationSearch always rendered when not hidden
- `apps/mobile/App.test.tsx`, `MainView.test.tsx`, `SpotifyMusicCard.test.tsx`, `SpotifyMusicCard.styles.test.ts` — updated tests/mocks
