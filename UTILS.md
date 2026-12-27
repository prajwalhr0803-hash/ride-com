# UTILS.md — utility tracker

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Regenerate: npm run utils:tracker (CI fails while this file is stale). -->
<!-- Before writing a helper: search here and reuse what exists. -->
<!-- New helpers go under a utils/ folder with a co-located test and a
<!-- one-line JSDoc purpose comment. -->

## apps/spectator/src/utils

### watch.ts

- `parseToken(pathname: string, search: string): string | null` — Extract the share token from /watch/<token> or ?token=<token> links.
- `isLinkGone(status: number): boolean` — True when the shared link has expired or been revoked (api says 404/410).
- `ageLabel(ageSecondsValue: number): string` — Age label for a stale marker, e.g. "12m ago". Never renders a stale fix as live.

## packages/shared/src/utils

### age.ts

- `ageSeconds(recordedAtMs: number, nowMs: number): number` — Whole seconds since a position was recorded; never negative.
- `isStale(recordedAtMs: number, nowMs: number): boolean` — True when a recorded position is too old to render as live.
