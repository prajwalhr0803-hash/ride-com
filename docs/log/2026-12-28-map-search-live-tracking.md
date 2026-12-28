# Map search, live tracking, and startup recovery

**Commit:** `1531ee8` · **Date:** 2026-12-28 · **Feature:** mobile ride flow

## What was completed

- Added Mapbox destination search on the map and in the stops panel. Choosing a map result goes directly to route preview, without an idle planning button.
- Separated Add Stop, Stops, and GPS recenter controls; the search field reserves their lane and the active-ride banner sits below search.
- Surfaced actionable pull-over and duplicate invite-code errors instead of generic server failures.
- Connected ride tracking and SOS events to the mobile ride view, with a swipeable SOS toast.
- Fixed the SOS toast's duplicate declaration and conditional-hook startup failure.

## How the code works

`usePlaceSearch` debounces Mapbox geocoding and suppresses stale responses. `DestinationSearch` sends selected coordinates into route planning; `StopListPanel` sends selected map places to the stop API. `RideMapChrome` groups the top-right controls, while `RideMap` places recenter below the stack. The API translates Prisma unique-constraint targets for invite codes into a 409 conflict with user-facing guidance. SOS hooks run consistently whether or not an event is currently present.

## Where it lives

- `apps/mobile/src/utils/mapboxSearch.ts`, `usePlaceSearch.ts` — Mapbox geocoding and debounced search.
- `apps/mobile/src/components/DestinationSearch.tsx`, `StopListPanel.tsx` — destination and stop search UI.
- `apps/mobile/src/components/MainView.tsx`, `RideMap.tsx`, `RideMapChrome.tsx` — route flow and map controls.
- `apps/mobile/src/app/useLiveTracking.ts`, `components/SOSToast.tsx` — tracking events and SOS presentation.
- `apps/api/src/rides/rides.service.ts` — duplicate invite-code conflict response.
- Co-located tests cover search, stop selection, control layout, duplicate codes, and SOS event transitions.

## Verification

- `npm test`: all workspace tests pass.
- `npm run typecheck --workspaces --if-present`, `npm run lint`, `npm run check:tests`, and `npm run utils:tracker:check` pass.
- Android JS bundle export succeeds; Expo Doctor passes all 20 checks.
- Device launch still requires a fresh native development build: the current fingerprint is stale and this machine lacks the Android SDK/JDK. The EAS cloud build plan was not run.
