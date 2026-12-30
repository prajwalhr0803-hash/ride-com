# SOS/pullover member alerts + colored toasts, viewer invite, panel collapse fix

**Commit:** this commit · **Date:** 2026-12-30 · **Feature:** ride-member alert notifications, invite-a-viewer, stop-to-stop start fix

## What was completed
- SOS and pull-over now reach every other ride member end-to-end (backend
  already broadcast both over the ride WebSocket room):
  - SOS receivers get the existing red `SOSToast` alert card.
  - Pull-over receivers get a toast ("{name} is pulling over") — the
    frontend previously had no `pullover` listener at all.
  - Own broadcasts are filtered (`userId === session.user.id`), so the
    sender no longer sees their own alert card/toast echo.
- Sender confirmation toasts are colored via a new `ToastKind`
  (`info` default, `success` green, `danger` red): pull-over sent →
  green, SOS sent/failed → red, viewer link copied → green. Kind flows
  `useApp` (`reportStatus` wrapper resets to info on every other status)
  → `MainView` → `RideMapChrome` toast styles.
- Invite viewer: circular Share-icon button (right side of the safety
  row) mints a 4-hour spectator link (`POST /rides/:id/shares`), copies
  `EXPO_PUBLIC_SPECTATOR_URL/watch/<token>` (default
  `http://localhost:5173`) to the clipboard via `expo-clipboard`
  (lazy-imported), and toasts green. Requires an APK rebuild (native dep).
- Panel overlap fixed: Start navigation / Next stop collapse the top
  route panel (`collapseKey` prop) and auto-start guidance as soon as
  the leg finishes planning (20s guard), instead of leaving the panel
  open over a second Start tap. This was the "double drawer / drawer
  remains open / stop-to-stop preview not working" report.

## How the code works
- `useLiveTracking` returns `pulloverEvent` alongside `sosEvent`; both
  auto-clear after 30s and ignore self.
- `useApp.setActionStatus(message, kind = "info")` is the single setter
  (state renamed internally); all existing call sites default to info.
- `buildViewerLink(token, base?)` in `utils/viewerLink.ts`; share minting
  in `ApiClient.createShare`.
- `RouteSearchPanel` accepts `collapseKey`; MainView bumps it in
  `beginSequentialLeg`, which also arms `pendingAutoStart`. The
  auto-start effect fires `startNavigation()` when `plannedRoute` lands.

## Where it lives
- `apps/mobile/src/app/useLiveTracking.ts` — pullover listener + self-filter
- `apps/mobile/src/app/useApp.ts` — toast kinds, invite handler
- `apps/mobile/src/components/RideMapChrome.tsx` — colored toast variants
- `apps/mobile/src/components/SafetyActions.tsx` — invite button
- `apps/mobile/src/utils/viewerLink.ts`, `api/apiClient.ts` — link + share API
- `apps/mobile/src/components/RouteSearchPanel.tsx` — collapseKey
