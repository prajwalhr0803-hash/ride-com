# Mobile map-shell controls — stop mode, toast feedback, GPS recenter

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** mobile map-shell control polish

## What was completed

- Stop mode toggle moved into the destination search bar: single MapPin icon inside the search box (lime primary when active, red destructive when stop mode is on). No redundant external pin button remains.
- Stop mode activation shows a toast: "Long press on the map to add a stop" (auto-fades after 3.5s). Tapping the pin again exits stop mode.
- Long-press on the map in stop mode adds a stop via the same search flow — no separate stop UI needed.
- Recenter is now a text-only "GPS" button pinned near the bottom bezel. Visible only when not navigating, or when navigating and the user has manually scrolled the map (single tap returns to GPS location).
- Navigation camera controls consolidated into a single direction-toggle button: "↑ North" / "✚ Follow" with arrow + crosshair icon pair, indicating current orientation mode. One button toggles both align-north and follow-heading.
- All action toasts (pull over, SOS, download, stop added) appear as a centered toast near the bottom bezel and auto-fade after 3.5s.
- Removed transient "Location tracking started." status message — auto-started tracking runs silently; errors still report.
- Fixed pin icon alignment inside search box (vertically centered, right-edge).
- Tests updated: RideMap, RideMapNavigation, RideMapChrome, RideMap.styles, ActionButtons, App.

## How the code works

- `DestinationSearch.tsx` accepts `stopMode` and `onToggleStopMode` props; its internal pin button toggles stop mode and changes color/icon (MapPin → Close, primary → destructive).
- `RideMap.tsx` renders the recenter text button conditionally (`!navigationActive || userScrolled`), shows toasts via `rideMapStyles.toast`, and passes stop mode through to DestinationSearch.
- `RideMapChrome.tsx` removed the redundant external pin button; keeps only the route/stops list button. Toast component shows action feedback near the bottom bezel.
- `MainView.tsx` wires `onToggleStopMode` to `setStopMode` and removed stopMode/onToggleStopMode from RideMapChrome props.
- `useApp.ts` reads `MAPBOX_ACCESS_TOKEN` at call time (not module load) so env stubbing works in tests.

## Where it lives

- `apps/mobile/src/components/DestinationSearch.tsx` — stop mode toggle inside search bar
- `apps/mobile/src/components/RideMap.tsx` — recenter button, toasts, stop mode wiring
- `apps/mobile/src/components/RideMap.styles.ts` — toast + recenter text button styles
- `apps/mobile/src/components/RideMapChrome.tsx` — removed external pin button
- `apps/mobile/src/components/MainView.tsx` — stop mode prop wiring
- `apps/mobile/src/app/useApp.ts` — token read at call time
- Co-located tests updated for all changed components
