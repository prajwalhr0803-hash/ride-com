# Mobile UI polish: labels, disabled states, empty state

**Commit:** this commit · **Date:** 2026-12-28 · **Feature:** mobile UI polish on login, ride setup, stops, and SOS screens

## What was completed

- RideSetupView: explicit labels above each input, placeholders as format hints, primary vs secondary button styling, disabled button now shows `opacity: 0.5`, 44px min hit area.
- LoginView: softer config error that no longer leaks the raw env-var name; disabled button visual state.
- StopsView: disabled Add button visual state; empty-state copy now reads "Start tracking, then add one below."
- SosButton: countdown state shown in darker red; 44px min hit area.
- Tests: updated RideSetupView, StopsView, and App tests to match intentional copy/placeholder changes; full suite green (scripts 10/10, api 81/81, mobile 88/88, spectator 13/13, shared 7/7).

## How the code works

Each screen keeps its existing behavior and component contracts; only styling, label placement, placeholder text, and disabled visual state changed. `better-typography` (label above input, placeholder as format hint), `make-interfaces-feel-better` (min 44px hit area, disabled-state feedback), `impeccable` craft floor (states: disabled/loading/empty, copy names the action), and `ui-design-brain` (one primary per section, restraint over decoration) guided the changes. No logic, props, or navigation changed.

## Where it lives

- `apps/mobile/src/components/LoginView.tsx`
- `apps/mobile/src/components/RideSetupView.tsx`
- `apps/mobile/src/components/StopsView.tsx`
- `apps/mobile/src/components/SosButton.tsx`
- Co-located tests: `*.test.tsx` beside each component; `apps/mobile/App.test.tsx` updated for the ride-setup placeholder.
