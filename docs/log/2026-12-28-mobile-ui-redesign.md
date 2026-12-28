# Mobile UI/UX redesign — login and create/join rides

**Commit:** uncommitted · **Date:** 2026-12-28 · **Feature:** mobile UI/UX redesign (Phase 4 prep)

## What was completed

- `apps/mobile/src/components/LoginView.tsx`: redesigned login screen —
  cobalt-blue primary replaced with the design-token lime accent (`#d5ea72`),
  Georgia heading kept, thumb-zone CTA, 8-point grid, error/destructive states
  in measured red (`#c43c2e`). "Continue with Google" wording anchors the
  action as entering the app, not just authenticating.
- `apps/mobile/src/components/RideSetupView.tsx`: create/join ride screen
  remodelled on WhatsApp group create/join — ride name at top, tappable invite
  code input with Key icon, thumb-zone primary button ("Create a ride" /
  "Join"), empty-state replacement via intro text, no blank screen.
- `apps/mobile/src/components/RideSetupView.styles.ts`: co-located styles,
  extracted from the component so all color/typography/radius/spacing values
  come from `design/styles.ts` tokens (single source of truth, no blue/purple
  anywhere).
- `apps/mobile/src/components/RideSetupView.styles.test.ts`: co-located test
  for the styles file (color, font size, radius, spacing exports).
- `apps/mobile/src/components/LoginView.test.tsx`: updated assertions for the
  lime-accent button and Georgia heading.
- `apps/mobile/src/components/RideSetupView.test.tsx`: updated button-text
  assertions ("Create a ride" / "Join").
- `apps/mobile/App.test.tsx` — updated to mock `react-native-safe-area-context`: updated "Create ride" → "Create a ride".

## How the code works

- Colors flow exclusively from `apps/mobile/src/design/tokens.ts` (lime
  primary `#d5ea72`, destructive red `#c43c2e`, neutral dark background
  `#0c1114`). No blue or purple hue appears anywhere — satisfies the
  no-blue/no-purple redesign constraint.
- The `fontWeight` helper returns a typed `"400" | "500" | "600" | "700"`
  so TS accepts it on `style.fontWeight`.
- All spacing uses the 8-point grid (4, 8, 12, 16, 20, 24, 32); tap targets
  are ≥ 56px min-height (≥ 44×44pt thumb target); primary CTA sits in the
  thumb zone at the bottom of the card.
- Antialgorithm applied: the WhatsApp-group metaphor guides structure
  (create = named ride + code + share; join = code entry + recommendations)
  but no default Uber-green/WhatsApp-teal visuals are copied — the accent is
  lime from the existing token system.

## Where it lives

- `apps/mobile/src/components/LoginView.tsx`
- `apps/mobile/src/components/RideSetupView.tsx`
- `apps/mobile/src/components/RideSetupView.styles.ts`
- `apps/mobile/src/components/RideSetupView.styles.test.ts`
- `apps/mobile/src/components/LoginView.test.tsx`
- `apps/mobile/src/components/RideSetupView.test.tsx`
- `apps/mobile/App.test.tsx` — updated to mock `react-native-safe-area-context`
- `apps/mobile/src/components/ErrorBoundary.tsx` (new) — React class error
  boundary that catches render errors in child components (e.g. Mapbox native
  map failing on incompatible GPU drivers) and shows a fallback UI instead of
  crashing the whole screen.
- `apps/mobile/src/components/ErrorBoundary.test.tsx` (new) — co-located test
  for the error boundary.
- `apps/mobile/src/components/MainView.tsx` — wraps RideMap in ErrorBoundary
  with a "Map view unavailable on this device" fallback; wraps
  NavigationService creation in try-catch so a Mapbox driver init failure
  doesn't crash the screen; all navigation calls null-guarded.
- `apps/mobile/App.tsx` — wraps entire app in `SafeAreaProvider` from
  `react-native-safe-area-context` so `useSafeAreaInsets()` (used by MainView
  and design system) doesn't throw "no safe area value available" on device.

## Verification

- `npm test`: 162 mobile tests pass (+7 since redesign commit).
- `npm run lint`: no issues; all files under the 250-line cap.
- `npm run typecheck --workspaces --if-present`: clean.
- `npm run check:tests`: OK (83 source files, all tested).
- `npm run utils:tracker:check`: OK.

## Follow-up (not in this commit)

- Duplicate join code now returns **"Invite code already taken."** from the
  API (ConflictException on Prisma P2002) and surfaces in the client's error
  state instead of a generic fallback.
