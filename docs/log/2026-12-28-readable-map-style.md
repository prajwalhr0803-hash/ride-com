# Readable colored map style

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** ride map cartography

## What was completed

- Replace the monochrome dark ride map with Mapbox Streets, which shows colored roads, parks, water, and labels.
- Add regression coverage to keep the readable map style in use with the navigation viewport.

## How the code works

`RideMap` selects Mapbox's installed `StyleURL.Street` preset. The existing navigation viewport and route-line styling remain active above that basemap, so the route preview and guidance continue using the same highlighted path.

## Where it lives

- `apps/mobile/src/components/RideMap.tsx` — base map style selection.
- `apps/mobile/src/components/RideMapNavigation.test.tsx` — map style and route viewport regression coverage.
