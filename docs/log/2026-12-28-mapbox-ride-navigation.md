# Mapbox ride navigation

**Commit:** see repository history · **Date:** 2026-12-28 · **Feature:** route planning, GPS recenter, and turn-by-turn ride guidance

## What was completed

- Added map long-press destination selection and Mapbox driving-route preview.
- Added Start, Exit navigation, Resume, and End route actions. Exiting guidance keeps the planned native route available; ending it releases the route.
- Added a one-shot GPS fix for the map recenter control, including permission-denied and location-failure feedback.
- Moved one-shot location and tracking actions into a tested utility; tracking start, stop, permission, and provider failures now update visible status.
- Kept tracking, pull-over, SOS, offline download, and route stops available while guidance is active.
- Moved route stops into an Expo UI native bottom sheet and added visible pending and failure feedback for map actions.
- Replaced navigation turn glyphs with the platform icon component.

## How the code works

`MainView` owns the route-preview/guidance view state and delegates route lifecycle to `NavigationService`. `MapboxNavigationDriver` adapts native Mapbox route requests and progress events to RideCom's route contract. `RideMap` renders the navigation viewport and provides recenter and long-press events. The GPS recenter action requests a foreground permission and one current fix without adding that fix to the offline tracking queue. `RideMapChrome` keeps the stops sheet and ride status visible over the map.

## Where it lives

- `apps/mobile/src/navigation/navigation.ts` and `mapboxDriver.ts` — app-owned navigation boundary and Mapbox adapter.
- `apps/mobile/src/components/MainView.tsx`, `RideMap.tsx`, `RideNavigationPanel.tsx`, and `RideMapChrome.tsx` — map, route actions, status, and stops sheet.
- `apps/mobile/src/location/expoLocationProvider.ts`, `apps/mobile/src/app/useApp.ts`, and `apps/mobile/src/utils/rideLocationActions.ts` — one-shot location, tracking, and ride action feedback.
- Co-located tests cover route preview/start/exit/resume/end, GPS recenter, tracking failures, stop sheet, and route-request failure recovery.
