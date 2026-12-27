# UTILS.md — utility tracker

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Regenerate: npm run utils:tracker (CI fails while this file is stale). -->
<!-- Before writing a helper: search here and reuse what exists. -->
<!-- New helpers go under a utils/ folder with a co-located test and a
<!-- one-line JSDoc purpose comment. -->

## packages/shared/src/utils

### age.ts

- `ageSeconds(recordedAtMs: number, nowMs: number): number` — Whole seconds since a position was recorded; never negative.
- `isStale(recordedAtMs: number, nowMs: number): boolean` — True when a recorded position is too old to render as live.
