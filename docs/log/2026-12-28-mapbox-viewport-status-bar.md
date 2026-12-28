# Mapbox viewport and status bar layout

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** route preview rendering, route cleanup, and system-bar layout

## What was completed

- Keep the Mapbox Navigation map implementation and its child viewport mounted before route planning, during preview and guidance, and after ending a route.
- Apply the RideCom route highlight to preview and guidance, including traveled route segments.
- Reserve the top safe-area inset for the system status bar so the ride map and controls begin below it.
- Mount the light status bar globally and configure its native startup style with the Expo SDK 58 plugin.

## How the code works

`RideMap` always supplies `NAVIGATION_MAP_VIEW_IMPL` and renders `NavigationViewport` as its direct map child. The viewport applies route-line colors to Mapbox's native preview and guidance layers. `MainView` separates a safe-area-height system-bar strip from the ride content; top overlays are positioned within that content, while bottom controls retain their safe-area offsets. Expo's edge-to-edge system bars remain transparent, so the strip's app background isolates the status bar without deprecated Android translucency or background-color props.

## Where it lives

- `apps/mobile/src/components/RideMap.tsx` and `RideMap.test.tsx` — persistent navigation map, highlighted path, and end-route regression coverage.
- `apps/mobile/src/components/MainView.tsx`, `MainView.styles.ts`, and `MainView.test.tsx` — status-bar inset and content layout.
- `apps/mobile/src/components/DestinationSearch.tsx` and `RideMapChrome.tsx` — overlays positioned relative to the map area.
- `apps/mobile/App.tsx`, `App.test.tsx`, and `app.json` — global runtime status-bar style and SDK plugin configuration.
