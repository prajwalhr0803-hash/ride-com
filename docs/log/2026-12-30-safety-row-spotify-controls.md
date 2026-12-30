# Bottom bar removal, safety row, GPS recenter, Spotify card rebuild

**Commit:** this commit · **Date:** 2026-12-30 · **Feature:** bottom controls simplified; Spotify card fixed (no truncation)

## What was completed
- Removed the bottom-most action bar (`ActionButtons` + old `SosButton`):
  Pull over/SOS/Download pills and the duplicate media row are gone.
  Media controls live only in the Spotify card now.
- New `SafetyActions` row above the music card: circular pull-over button
  with a bike-on-side-stand icon (`Bike`: SF `bicycle` / Material
  `two-wheeler`) on the left, a central 72dp red SOS circle, and a spacer
  keeping SOS centered. Download-offline and jam-link buttons are removed
  from the UI (handlers remain in `useApp`).
- GPS recenter FAB returned to the map (`gps-recenter-button`): centers on
  the rider + following camera; hidden during active guidance (the
  direction toggle covers it there).
- Spotify card rebuilt single-row and auto-height: the old fixed 56/96dp
  height with `overflow:hidden` clipped the transport row and text. Now:
  artwork (44, 1px black-10% outline) → text block (`flex:1, minWidth:0`,
  1-line tail ellipsis) → transport. Controls enlarged (prev/next 52dp,
  play/pause 64dp green) with 0.96 press-scale; the hide (✕) button
  beside the controls is removed. Concentric radius: card 20 = artwork
  8 + padding 12. No-track copy now explains controls work without the
  notification-access grant.

## How the code works
- `SafetyActions` is presentational; `onSos`/`onPullover` flow
  MainView ← App ← `useApp` as before.
- `RideMap` gained the recenter FAB (position-gated, suppressed while
  navigating); `RideMapChrome` GPS/queue readouts moved up (276/300dp) so
  they no longer collide with the safety row.
- Spotify card height is content-driven end-to-end (no fixed heights, no
  overflow hidden), so long track/artist text ellipsizes inside its
  shrinking text block instead of clipping.

## Where it lives
- `apps/mobile/src/components/SafetyActions.tsx` — SOS + pull-over row
- `apps/mobile/src/components/SpotifyMusicCard.tsx` (+`.styles.ts`) — rebuilt card
- `apps/mobile/src/components/RideMap.tsx` — GPS recenter FAB
- Deleted: `ActionButtons`, `SosButton`
- Verified on device (Moto G57): track/artist readouts, large transport,
  central SOS, bike pull-over, GPS button all render without truncation.
