# Sequential stop navigation — one by one, arrival choice

**Commit:** this commit · **Date:** 2026-12-30 · **Feature:** route through stops in order like Google Maps; at each stop choose End or Next

## What was completed
- Navigation now proceeds stop-by-stop in the preview order (Fastest or
  Keep-my-order), locked in when navigation starts so GPS movement can't
  reshuffle the remaining order mid-ride.
- Reaching a stop (within 50 m, or the manual **Arrived** button in active
  guidance) stops guidance and shows `StopArrivalPanel`: "Arrived at X ·
  Stop k of n · Next: Y" with **End navigation** and **Next stop**
  (Finish on the last stop).
- Proceeding marks the stop `done` and plans the route to the next pending
  stop. Ending navigation at a stop leaves it `pending` and clears the
  route/order lock, so the day can resume from the top panel.
- `setStopStatus` added to the route model and `handleSetStopStatus` to
  the stop handlers; `useStopFlow` no longer owns start-navigation (the
  sequential engine does).

## How the code works
- `useSequentialStops` holds `lockedOrderIds`, `activeStopId`,
  `arrivedStopId`. `startNavigation` activates the first pending/active
  stop in preview order, marks it `active`, and calls
  `onSelectDestination` (existing single-stop planning +
  RideNavigationPanel Start flow). Arrival is a position effect;
  `markArrived` is the manual fallback wired to the guidance panel's
  Arrived button.
- `proceedToNextStop` marks the arrived stop done, then activates the
  next pending/active stop after it in the locked order (explicitly
  excluding the just-done stop, since props refresh async). With no
  next stop it clears route/lock — day complete.
- `endNavigation` resets the current stop to `pending`, clears the
  lock, route, and active flag.

## Where it lives
- `apps/mobile/src/app/useSequentialStops.ts` — sequence engine
- `apps/mobile/src/components/StopArrivalPanel.tsx` — arrival choice card
- `apps/mobile/src/components/RideNavigationPanel.tsx` — Arrived button
- `apps/mobile/src/route/route.ts` — `setStopStatus`
