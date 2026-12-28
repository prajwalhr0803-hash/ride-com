# Live navigation guidance and route alternatives

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** live navigation map HUD and route alternatives

## What was completed

- Removed collisions between live guidance, rider status, stops, and camera controls by measuring the guidance panel and placing map controls below it.
- Added arrival estimates, remaining trip time, route-time differences, and maneuver text that avoids compass-only departure prompts.
- Requests one Mapbox alternative when available and lets the rider accept it or keep the current route.

## How the code works

`useNavigationRoute` owns route planning, the primary choice, and the fastest returned alternative. The current route stays selected until the rider accepts the alternative; rejecting it only dismisses the suggestion. `NavigationService` retains every native route choice and releases all of them when replaced or ended. During guidance, `MainView` measures the HUD and uses its height to position stops/camera controls and the navigation viewport.

## Where it lives

- `apps/mobile/src/app/useNavigationRoute.ts` — route planning and explicit alternative selection.
- `apps/mobile/src/navigation/navigation.ts` and `mapboxDriver.ts` — route-choice lifecycle and Mapbox alternatives.
- `apps/mobile/src/navigation/NavigationView.tsx` — ETA, saved-time, and maneuver guidance.
- `apps/mobile/src/components/MainView.tsx`, `RideNavigationPanel.tsx`, `RoutePreview.tsx`, `RideMap.tsx`, and `RideMapChrome.tsx` — measured map HUD and route preview.
