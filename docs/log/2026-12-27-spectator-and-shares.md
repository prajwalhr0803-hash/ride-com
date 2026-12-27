# Spectator viewer + share links

**Commit:** this commit · **Date:** 2026-12-27 · **Feature:** spectator mode

## What was completed

- API (`apps/api/src/shares/`): `POST /rides/:id/shares` mints a random
  token (raw value returned once, SHA-256 hash stored), `GET /watch/:token`
  resolves it server-side on every request (404 unknown/revoked, 410
  expired), `DELETE /shares/:id` revokes. Latest position is read with a
  raw PostGIS query; SOS state comes from the newest `sos` ride event.
- Spectator web (`apps/spectator/`): Vite + React 19 + Tailwind v4 +
  Mapbox GL JS + my-ui `Card` (installed from npm). Page at
  `/watch/<token>` (or `?token=`), polls every 15 s, shows rider name,
  ride status, SOS banner, and stale marking ("Last seen …" past the
  shared 30 s threshold — never rendered as live). Expired/revoked links
  and unreachable-api states are distinct.
- Without `VITE_MAPBOX_ACCESS_TOKEN` the map area shows coordinates as
  text instead of a fake map. Production build verified.

## How the code works

- Token lifecycle is entirely server-side: create → hash stored →
  watch resolves hash, checks `revoked_at`/`expires_at`, returns position.
  Default TTL 4 h; `ttlSeconds` in the create body overrides.
- Dev without CORS: Vite proxy forwards `/watch` and `/health` to
  `localhost:3000`; set `VITE_WATCH_API_BASE` for a deployed api.
- Stale/age logic is reused from `@ride-com/shared` (`utils/age`,
  `STALE_POSITION_S`) — one definition across apps.
- localStorage-free, no login, no notifications, per the plan: viewers
  only see changes while the page is open.

## Where it lives

- `apps/api/src/shares/` — service, controller, module (+ tests);
  `apps/api/src/interfaces/share-inputs.ts`.
- `apps/spectator/` — `src/App.tsx`, `src/components/WatchMap.tsx`,
  `src/api/watchClient.ts`, `src/utils/watch.ts`, `src/interfaces/watch.ts`,
  `.env.example`.
- `UTILS.md` regenerated (spectator utils now tracked).
