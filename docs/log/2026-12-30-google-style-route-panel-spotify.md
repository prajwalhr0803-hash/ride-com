# Google-style route panel (no drawers) + in-app Spotify control

**Commit:** this commit · **Date:** 2026-12-30 · **Feature:** add-stop/preview UX rebuilt Google-Maps style; Spotify controlled in-app via media session

## What was completed
- Removed all drawer/sheet UX for stops: `StopFlowSheets`, `AddStopSearch`,
  `StopListPanel`, `DestinationSearch`, and the map-chrome stop buttons are
  deleted. `RideMapChrome` is now status-only (toast/GPS/queue).
- New top-anchored `RouteSearchPanel` (Google directions pattern): collapsed
  search pill; expanded it shows Your location → stop rows → "+ Add stop" →
  Destination, with ONE shared search field whose results apply to the
  active field. Inline preview (Fastest/Keep-my-order + Start navigation)
  sits at the bottom of the same panel. No modal ever opens.
- Root cause of "add stop not working": the old sheet's default Customers
  tab filtered Mapbox results to POIs only, hiding most places, behind a
  BottomSheet. The panel shows every result unfiltered; duplicates render
  as disabled `Added` rows.
- Stop editing is inline in the panel (`StopWaypointRow`): tap a stop to
  edit address/due/priority, ↑ to move up, ✕ for inline remove-confirm.
- Spotify is now controlled in-app like Google Maps: Connect no longer
  opens `spotify://`. A new local Expo native module
  (`modules/media-session`) dispatches media-key events
  (`AudioManager.dispatchMediaKeyEvent`) to the active session and reads
  now-playing state via `MediaSessionManager`. `useSpotifyPlayer` polls
  every 2.5 s when connected and falls back to media intents when the
  native module is absent. Connect UI redesigned (impeccable pass):
  Spotify badge + benefit line, filled Connect pill, distinct
  connecting/not-installed/error/connected states, inline transport in
  compact navigation mode, and a "Show track names" prompt that opens
  system notification-access settings (required for track-info reads).

## How the code works
- `RouteSearchPanel` owns expanded/active-field/query state.
  `useStopFlow` keeps only pin-drop mode, recents (cap 5), preview order,
  and next-stop navigation; presentation flags are gone.
- Results come from `usePlaceSearch` unfiltered; distance subtitles use
  haversine from the rider position. Duplicate detection
  (`isDuplicateStop`: placeId / ≤50 m / same label) drives the `Added`
  state and the handler guard in `routeStopHandlers`.
- Preview ordering unchanged: Fastest = urgent-by-due first, then
  nearest-neighbour; Start navigation selects the next pending stop.
- Native module: `MediaSessionModule` (Kotlin) + an empty
  `NotificationListenerService` declared in the module manifest.
  `getNowPlaying` prefers the `com.spotify.music` session and returns
  null without the listener permission — controls still work via key
  events either way. JS wrapper `src/utils/mediaSession.ts` loads the
  module lazily via dynamic import so tests/Expo Go never pull
  expo-modules-core at import time.
- Spotify state lives in `useSpotifyPlayer`; `useApp` re-exports it.
  `playerState` is now populated from the native module (track/artist,
  isPlaying, skip restrictions); artwork stays null (no bitmap bridge).

## Where it lives
- `apps/mobile/src/components/RouteSearchPanel.tsx` (+ `RouteSearchResults`, `StopWaypointRow`)
- `apps/mobile/src/components/SpotifyMusicCard.tsx` — redesigned connect/connected states
- `apps/mobile/src/app/useSpotifyPlayer.ts` — connect/poll/transport logic
- `apps/mobile/src/utils/mediaSession.ts` — native bridge wrapper
- `apps/mobile/modules/media-session/` — Kotlin Expo module (Android)
- Deleted: `StopFlowSheets`, `AddStopSearch`, `StopListPanel`, `DestinationSearch`
