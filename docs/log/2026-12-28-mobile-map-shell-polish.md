# Mobile action buttons to bottom bezel, download icon-only, map icons same size, pin inside search box

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** mobile map-shell UI polish

## What was completed

- Removed the transient "Location tracking started." status message so auto-started tracking no longer flashes text; tracking still begins when a ride starts, denial/permission errors still report.
- Pull over and SOS buttons moved down close to the bottom bezel: `ActionButtons` container now uses `useSafeAreaInsets()` with `bottom: spacing[4] + insets.bottom`, so buttons sit just above the navigation bar on the moto g57.
- Download offline button is now icon-only (Download icon, no text label), same 56×72 button size as Pull over/SOS.
- All three map control icons now the same size: recenter/gps (Crosshair), pin (MapPin), stop-list (Route) all render 20px icons inside 44×44 touch targets (recenter shrank from 52×52/22px).
- Pin icon placed inside the destination search box boundary on the right edge, colored lime primary (`#d5ea72`) so it reads as a distinct accent against foreground text; search input gained right padding so text never collides with the pin.
- Tests updated: `ActionButtons.test.tsx` and `App.test.tsx` query the download button by role (`name: "Download offline"`); `RideMap.styles.test.ts` expects the 44px recenter size.
- `RideMapChrome.test.tsx`, `MainView.test.tsx`, `App.test.tsx` "Open route stops" button label already matches ("Open route stops list").

## How the code works

- `rideLocationActions.ts` `toggleRideTracking` success branch no longer sets a "Location tracking started." status; it only reports denial when tracking is off.
- `ActionButtons.tsx` measures bottom safe-area insets and pins the button row to `spacing[4] + insets.bottom`; download renders only an `Icon` inside the standard `button` style.
- `RideMap.styles.ts` `recenterButton` is 44×44 with a 20px `Crosshair` icon, matching the `RideMapChrome` stop/pin buttons.
- `DestinationSearch.tsx` wraps the `TextInput` and a right-edge `Pin location` `TouchableOpacity` (lime `MapPin`, 20px) in a relative `searchWrapper`; input `paddingRight` increased to `spacing[8]`.
- `make-interfaces-feel-better` applied: minimum 44×44px hit areas, one accent color recolored per state, optical icon sizing; `impeccable` craft floor: no transient status text on auto-start, clear bottom-bezel affordance.

## Where it lives

- `apps/mobile/src/utils/rideLocationActions.ts` — tracking start status message removed
- `apps/mobile/src/components/ActionButtons.tsx` — bottom-bezel pin, download icon-only
- `apps/mobile/src/components/RideMap.styles.ts` — recenter button 44×44
- `apps/mobile/src/components/RideMap.tsx` — recenter icon 20px
- `apps/mobile/src/components/DestinationSearch.tsx` — pin inside search box, lime
- Co-located tests: `ActionButtons.test.tsx`, `RideMap.styles.test.ts`, `App.test.tsx`, `RideMapChrome.test.tsx`, `MainView.test.tsx` updated to match.
