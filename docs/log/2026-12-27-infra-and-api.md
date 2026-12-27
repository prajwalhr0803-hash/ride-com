# Infra + API scaffold (step 3)

**Commit:** this commit · **Date:** 2026-12-27 · **Feature:** backend foundation

## What was completed

- `infra/docker-compose.yml`: Postgres+PostGIS 16/3.4, Redis 7, LiveKit
  server (config in `infra/livekit.yaml`), healthchecks, named volumes.
  `.env.example` at repo root level under `infra/` — copy to `infra/.env`.
- `apps/api`: NestJS 11 + TypeScript + Prisma 6 scaffold.
  - Prisma schema + first migration for the 7 plan tables (`users`, `rides`,
    `ride_members`, `stops`, `location_points`, `ride_events`, `share_links`)
    with PostGIS `geometry` columns for route/positions.
  - `PrismaService`/`PrismaModule` (global), `HealthModule`
    (`GET /health`), `RidesModule` (`POST /rides`, `POST /rides/:id/join`,
    `GET /rides/:id`; creator auto-enrolled as lead in one transaction;
    path ids validated with `ParseUUIDPipe`).
  - Every source file has a co-located Jest test (13 tests); `postinstall`
    runs `prisma generate`, and CI runs it explicitly after `npm ci`.
- Verified live locally: compose Postgres/Redis healthy, LiveKit starts,
  `prisma migrate deploy` applies cleanly, built api serves `GET /health`
  and creates/fetches a ride end-to-end against PostGIS.

## How the code works

- Stack follows the plan document's Recommendation column: NestJS +
  Postgres/PostGIS for rides/history, Redis for live server state only,
  LiveKit for voice. Google OAuth, WebSocket gateway, sync and spectator
  endpoints are later steps — the schema already carries the fields they
  need (`google_sub`, `seq` replay key, `token_hash` + expiry).
- Run infra: `docker compose -f infra/docker-compose.yml up -d` (after
  `cp infra/.env.example infra/.env`).
- Run api: `DATABASE_URL=postgresql://ridecom:ridecom@localhost:5432/ridecom npm run prisma:migrate --workspace=@ride-com/api && npm start --workspace=@ride-com/api` (build first).
- Location points are keyed `(ride_id, user_id, seq)` so phone replays
  after offline periods cannot duplicate points.

## Where it lives

- `infra/` — compose file, LiveKit config, env template.
- `apps/api/` — `prisma/` (schema + migrations), `src/{prisma,health,rides,interfaces}/`, `src/main.ts`, `src/app.module.ts`.
- `.github/workflows/ci.yml` — explicit Prisma generate step.
