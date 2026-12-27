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
8. **Tech stack and architecture come from the plan document.** For any stack
   or architecture decision, use the Recommendation column of
   `Group ride app architecture and feasibility.md` (the feasibility table).
   Never substitute a provider or approach the document recommends against.
   Choices it leaves open (ORM, test runner, monorepo tooling) are free.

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
- `apps/`: `api` (NestJS + Prisma — scaffolded, step 3), `spectator` (Vite
  web viewer — scaffolded), `mobile` (Expo dev build via EAS — scaffolded),
  `assistant` (MCP microservice, phase 4).
- `infra/`, `prototypes/` — planned; prototypes are disposable risk spikes.
- `Group ride app architecture and feasibility.md` — canonical plan; its
  tables drive the constants in `packages/shared/src/constants`.

## Tech stack (locked by the plan document)

The feasibility doc's Recommendation column decides these. Do not deviate:

- **Maps / navigation / offline:** Mapbox — Navigation SDK behind our own RN
  module; offline via a corridor tile + routing-data download. Not Google Maps.
- **Backend:** NestJS + TypeScript. **Data:** Postgres + PostGIS (rides,
  history); Redis for live server state only.
- **On-device:** SQLite on the phone (route, offline queue, last known
  riders). Offline caching lives on the phone, never in server Redis.
- **Live tracking:** WebSocket, HTTPS sync fallback, on-device queue.
- **Voice intercom:** LiveKit (WebRTC).
- **Assistant:** Gemini Live API via a short-lived token from our API; fixed
  commands on-device. No Spotify API — jam = native Spotify Jam links; media
  control = Android system media controls.
- **Auth:** Google OAuth 2.0 PKCE (+ Sign in with Apple for iOS).
- **Mobile:** Expo development build (or bare RN); Expo Go can't load the
  native modules.
- **Spectator:** expiring-link web page (Mapbox GL JS), server-verified token.

## Setup gates (user actions)

Account and credential setup belongs to the user. When a phase needs
Mapbox, Gemini, LiveKit or Google OAuth credentials, stop and hand over
exact instructions. Secrets live in gitignored `.env` files only — never in
chat, code or commits.
