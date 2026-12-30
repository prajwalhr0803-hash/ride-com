# Google Maps light theme, unified search/add-stop, SOS/pullover rideId fix

**Commit:** this commit · **Date:** 2026-12-29 · **Feature:** GM3 light fidelity + unified place picking + emergency actions

## What was completed

- Theme switched from GM3 dark to GM3 **light** (Google Maps default): white surfaces, `#0b57d0` primary, `#f0f4f9` surface containers, `#d3e3fd` primary container, grey Google-style shadows. Status bar now dark-on-light; ride banner is a white pill.
- **Unified place picking:** destination search and add-stop are the same card (`DestinationSearch`). In stop mode it gains one subordinate inset field, **Stop name (optional)**, under the search field; the chosen result (or a map long-press) uses it as the stop label, falling back to the place label.
- **StopListPanel no longer has its own search box.** Its separate place search, type input, and add-at-current-location form are removed. It is now a stops list with one pill **Add a stop** button that closes the sheet and activates stop mode on the map's unified search card.
- **SOS/pullover fixed for joined rides:** `handleJoinRide` discarded the server response and used the invite code as the rideId, but every ride endpoint parses `:id` as a UUID, so joined rides 400'd on SOS/pullover/sync/stops. It now uses the `rideId` from the membership row returned by `POST /rides/join-by-code`.
- SOS/pullover now fetch a one-shot GPS fix when the tracker has not emitted yet, instead of dead-ending on "Waiting for a GPS fix"; missing session/ride reports a named recovery action.
- New `Search` and `Tag` icons (magnifier for the search field, tag for the stop-name field).

## How the code works

- make-interfaces-feel-better decisions for the stop-name field: concentric radii (card 28 = padding 12 + inner field 16), elevation via `boxShadow` with borders only on result dividers (structural), 44px hit areas on pin toggle/close/rows, pin toggle carries a static selected cue (primary-container fill + Close icon + `accessibilityState.selected`), subordinate tonal fill (`secondary`) so the optional field never competes with the primary search field.
- `RideMap` owns `stopName` state: the field edits it, result selection passes it to `onAddStop`, and map long-press in stop mode uses it as the label.
- `ensurePoint()` in `useApp` falls back to `expoLocationProvider.getCurrentPositionAsync()` + `locationPoint(...)` so SOS/pullover always have coordinates to send.

## Where it lives

- `apps/mobile/src/design/tokens.ts` — GM3 light roles
- `apps/mobile/src/components/DestinationSearch.tsx` — unified card + stop-name field
- `apps/mobile/src/components/StopListPanel.tsx` / `.styles.ts` — list + Add a stop handoff only
- `apps/mobile/src/components/RideMap.tsx`, `RideMapChrome.tsx`, `MainView.tsx` — stopName state and add-stop handoff wiring
- `apps/mobile/src/app/useApp.ts`, `src/api/apiClient.ts` — rideId from join-by-code, one-shot GPS for SOS/pullover
- Co-located tests updated: `DestinationSearch`, `StopListPanel(+styles)`, `RideMapChrome`, token/style suites
