# Mobile stops UI (list + add)

**Commit:** 0408f59 · **Date:** 2026-12-28 · **Feature:** mobile stops UI (Phase 3)

## What was completed

- `apps/mobile/src/api/apiClient.ts`: added `listStops()` (GET
  `/rides/{id}/stops`) and `addStop()` (POST `/rides/{id}/stops`), with
  GET support added to the client's request layer. Defined local `Stop`
  and `CreateStopInput` types matching the API contracts. Base URL from
  `EXPO_PUBLIC_API_URL`.
- `apps/mobile/src/components/StopsView.tsx`: overlay panel listing
  existing stops (type, coords, added by) and a form to add a new stop
  from the latest GPS fix. Add is disabled without a GPS fix or while
  busy.
- `apps/mobile/App.tsx`: "Stops" button on the ride shell opens the
  StopsView overlay; opening fetches stops via GET, adding POSTs then
  refreshes the list.
- `apps/mobile/.env.example`: documents `EXPO_PUBLIC_API_URL` and
  `EXPO_PUBLIC_GOOGLE_CLIENT_ID`.
- Tests: ApiClient GET/POST stops (URLs, method, headers, bodies),
  StopsView (list, empty state, add with fix coords, disable without
  fix, errors), full local gates pass.

## How the code works

- Tapping **Stops** on the ride shell loads the stop list from the API
  and shows it as an overlay on top of the map.
- **Add a stop** uses the latest GPS fix lat/lng and the entered type,
  POSTs to `/rides/{id}/stops`, then refreshes the list on success.
- Add is disabled until tracking yields a GPS fix.

## Where it lives

- `apps/mobile/src/api/apiClient.ts`
- `apps/mobile/src/components/StopsView.tsx`
- `apps/mobile/App.tsx`
- Tests beside each file.

## Follow-up (not in this commit)

- Map markers for stops on RideMap.
- Stop type chips instead of free text input.
- WebSocket `stop_added` live updates (requires mobile WebSocket client).
- Search places along route (Mapbox search) to prefill stop type/placeId.
