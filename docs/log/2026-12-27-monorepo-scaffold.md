# Monorepo scaffold + enforcement gates

**Commit:** `62629f2` · **Date:** 2026-12-27 · **Feature:** repository foundation

## What was completed

- npm workspaces monorepo root (`apps/*`, `packages/*`) with a shared
  TypeScript base and Node 22 pin.
- Enforcement gates, all verified green and negative-tested:
  - ESLint flat config with the 250-line `max-lines` cap;
  - `check-tests` file ↔ test mapping gate;
  - `track-utils` generating `UTILS.md` (stale file = CI fail);
  - husky pre-commit running lint → mapping → tracker → full tests;
  - CI workflow (job `test`) repeating every gate server-side — first run
    passed on GitHub in 21 s.
- `packages/shared` seed: cross-app contracts, separation-alert constants
  (spec-locked by tests), age utils. 17 tests total (10 node:test + 7 vitest).

## How the code works

- `npm test` = `node --test "scripts/**/*.test.mjs"` then each workspace's
  test script; `packages/shared` uses vitest, scripts use node:test.
- `scripts/check-tests.mjs` walks `apps/`, `packages/`, `scripts/` and
  requires a co-located `<name>.test.*` for every code file. Excluded by
  convention: `index.ts` barrels, `interfaces/` (type-only), `*.d.ts`,
  `*.config.ts`, and test files themselves.
- `scripts/track-utils.mjs` scans every workspace's `src/utils` folders,
  extracts exported functions/consts with their JSDoc purpose line, and
  regenerates `UTILS.md`; `--check` fails when the file is stale.
- The pre-commit hook (`.husky/pre-commit`) runs the four gates in order;
  any failure exits non-zero and git refuses the commit. Verified with a
  deliberate untested file.
- Shared constants mirror the architecture doc values; `ride.test.ts` fails
  if anyone changes them without the spec changing first.

## Where it lives

- Root: `package.json`, `tsconfig.base.json`, `eslint.config.js`, `.nvmrc`,
  `.gitignore`
- Gates: `.husky/pre-commit`, `.github/workflows/ci.yml`
- Gate scripts: `scripts/check-tests.mjs`, `scripts/track-utils.mjs` (+ tests)
- Generated tracker: `UTILS.md`
- Shared contracts: `packages/shared/src/{interfaces,constants,utils}/`
