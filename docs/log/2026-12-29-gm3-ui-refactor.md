# UI/UX refactor — GM3 replication from Google Maps UI_REFERENCE, big-arrow guidance

**Commit:** this commit · **Date:** 2026-12-29 · **Feature:** entire-app visual refactor

## What was completed

- Design tokens rebuilt from `/home/prajwal/maps-reconstruct/UI_REFERENCE.md` (GM3 dark Geo): surface `#131314`, card `#1e1f20`, primary `#a8c7fa`, primary-container `#0842a0`, error `#b3261e`/`#8c1d18`, outline `#444746`, nav turn `#00654f`. Roboto replaces Geist/Georgia everywhere (Material typescale 12/14/16/20/24/32/36). Material 3 radii (pill 20/full, sheet 28) replace the old 8dp scale.
- New `BrandMark` component (primary-container tile + pin) used on login and ride setup; Georgia wordmark and the old lime/Route tile removed.
- Turn-by-turn guidance is now a Google Maps turn card: green `#00654f` surface, 56px white maneuver arrow with an accessibility label, 36pt tabular distance, instruction + street, ETA pill on `#00513e`. Arrows are visible at a glance, not audio-only.
- Ride page de-slopped: pill search bar and action buttons, elevation via `boxShadow` instead of hairline borders, circular map controls without borders.
- Removed every hardcoded off-token color found in the sweep: ProfileView blue avatar ring (`#2438e0`), EmergencyContacts/BloodGroupSelector blue fills, StopsView blue button (`#2563eb`), SOSToast legacy shadows, App/Profile `#0e1013` backgrounds. All screens now resolve from the GM3 tokens.
- Login alerts use GM3 `errorContainer`/`onErrorContainer`; inputs are filled tonal fields; primary actions are M3 pills.

## How the code works

- `design/tokens.ts` is the single source: components reference semantic roles (`primary`, `card`, `navTurn`…) via `design/styles.ts`. Changing a role re-themes every screen.
- `navigation/NavigationView.tsx` maps each `TurnDirection` to a large Material arrow icon (`ArrowUp`, `TurnLeft`, `TurnRight`, U-turns, `Flag`) rendered at 56px on the green card, with `ARROW_LABELS` for screen readers.
- `components/BrandMark.tsx` sizes its tile radius proportionally (30% of size) so the mark reads correctly at 40/48/56dp.

## Where it lives

- `apps/mobile/src/design/tokens.ts`, `styles.ts` (+ tests) — GM3 palette/type/radius
- `apps/mobile/src/components/BrandMark.tsx` (+ test) — shared brand tile
- `apps/mobile/src/navigation/NavigationView.tsx` — big-arrow turn card
- Restyled on tokens: `LoginView`, `RideSetupView(+styles)`, `ProfileView`, `EmergencyContacts`, `BloodGroupSelector`, `StopsView`, `ImageSource`, `StopListPanel`, `SOSToast`, `ActionButtons`, `RideMapChrome`, `DestinationSearch`, `RoutePreview`, `RideNavigationPanel`, `App.tsx`
