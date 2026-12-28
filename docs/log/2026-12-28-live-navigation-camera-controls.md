# Live navigation camera controls

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** recentering and map orientation during guidance

## What was completed

- Show a follow-direction control when the user pans or otherwise detaches the live navigation camera.
- Add a north-up control during guidance; it holds the map at the rider's current position with zero bearing and pitch.
- Keep camera-state events within the navigation service and Mapbox driver boundary.

## How the code works

The Mapbox camera-state listener reports `idle` after map gestures. `MapboxNavigationDriver` forwards those events to `NavigationService`, which keeps the current camera state and notifies `MainView`. `RideMap` shows the follow-direction button whenever guidance is active and the camera is not following. Pressing it restores Mapbox's `following` state; the north-up control switches to `idle` before setting the camera bearing to zero.

## Where it lives

- `apps/mobile/src/navigation/navigation.ts` and `mapboxDriver.ts` — camera-state contract, event subscription, and state updates.
- `apps/mobile/src/components/MainView.tsx` and `RideMap.tsx` — camera-state UI, north alignment, and follow action.
- Co-located navigation and map tests cover camera events, button visibility, route styling, and camera alignment.
