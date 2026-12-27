# Agent guide — ride-com

Read this before working in this repo. The rules here are standing
instructions from the project owner.

## Standing rules

1. **Tests everywhere.** Every code file has a co-located `<name>.test.*`.
   Untested code is never committed — `npm run check:tests` enforces it and
   the pre-commit hook refuses the commit.
2. **Gates on commit.** Husky pre-commit runs lint → test mapping → util
   tracker → full test suite; CI (`.github/workflows/ci.yml`, job `test`)
   repeats all of it. A failing gate rejects the commit.
3. **250-line cap.** ESLint `max-lines` on every file, tests included.
   Split by job, not by line count.
4. **Reuse before writing.** Check `UTILS.md` (generated — `npm run
   utils:tracker`) before writing a helper. New helpers go under a `utils/`
   folder with a test and a one-line JSDoc purpose.
5. **Modular by function.** One responsibility per module; cross-module
   imports only through the module's `index.ts`. Common helpers under
   `utils/`; cross-app types under `interfaces/`.
6. **Docs after every commit.** Each commit that changes code or behaviour
   adds `docs/log/<date>-<slug>.md` (feature worked on, what was completed,
   how the code works, where it lives, commit hash) plus a row in the
   `docs/README.md` index. Write it in the same commit.
7. **MCP/agent items** belong to the `apps/assistant` microservice (build
   phase 4 — not scaffolded yet).

## Commands

| Command | What |
| --- | --- |
| `npm run lint` | ESLint incl. the 250-line cap |
| `npm run check:tests` | file ↔ test mapping gate |
| `npm run utils:tracker` / `utils:tracker:check` | regenerate / verify `UTILS.md` |
| `npm test` | node:test for `scripts/` + vitest per workspace |
| `npm run typecheck --workspaces --if-present` | tsc per workspace |

## Layout

- `packages/shared` — cross-app contracts: `interfaces/`, `constants/`,
  `utils/`.
- `apps/` (planned): `mobile` (Expo dev build), `api` (NestJS + Prisma),
  `spectator` (Vite web viewer), `assistant` (MCP microservice, phase 4).
- `infra/`, `prototypes/` — planned; prototypes are disposable risk spikes.
- `Group ride app architecture and feasibility.md` — canonical plan; its
  tables drive the constants in `packages/shared/src/constants`.

## Setup gates (user actions)

Account and credential setup belongs to the user. When a phase needs
Mapbox, Gemini, LiveKit or Google OAuth credentials, stop and hand over
exact instructions. Secrets live in gitignored `.env` files only — never in
chat, code or commits.
