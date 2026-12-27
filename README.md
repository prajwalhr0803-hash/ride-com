# RideCom

RideCom is a group motorcycle ride app for Android and iOS. It combines
navigation, live position sharing, rider communication, and expiring-link
spectator viewing.

The architecture and feature decisions are defined in
[Group ride app architecture and feasibility.md](<./Group ride app architecture and feasibility.md>).
That document is the source of truth for providers and system design.

## Current status

The monorepo is in its initial scaffold phase:

- **API:** NestJS health, ride, and expiring share-link endpoints with Prisma
- **Database:** Postgres with PostGIS
- **Local services:** Postgres, Redis, and LiveKit through Docker Compose
- **Mobile:** Expo development-build shell with a Mapbox map and offline-area
  download prototype
- **Spectator:** Vite and React viewer for expiring share links
- **Shared:** Cross-app constants, interfaces, and utilities
- **Assistant:** Planned; not yet scaffolded

Live tracking, authentication, voice intercom, and the full ride workflow are
not complete yet.

## Repository layout

| Path | Purpose |
| --- | --- |
| `apps/api/` | NestJS API and Prisma data layer |
| `apps/mobile/` | Expo React Native app |
| `apps/spectator/` | Vite React spectator viewer |
| `apps/assistant/` | Planned MCP/assistant microservice |
| `packages/shared/` | Shared constants, interfaces, and utilities |
| `infra/` | Docker Compose and local service configuration |
| `docs/` | Architecture decisions, commit logs, and project documentation |
| `scripts/` | Repository test-mapping and utility-tracking gates |

## Technology choices

- Mobile: Expo development build or bare React Native
- API: NestJS and TypeScript
- Data: Postgres with PostGIS
- Live server state: Redis
- On-device data: SQLite
- Maps and offline navigation: Mapbox
- Voice: LiveKit WebRTC
- Spectator: Expiring server-verified links
- Authentication: Google OAuth 2.0 PKCE, with Sign in with Apple planned for iOS

Do not replace Mapbox, PostGIS, NestJS, or LiveKit with an alternative without
updating the architecture document and feasibility decision first.

## Prerequisites

- Node.js 22 or newer
- npm workspaces
- Docker with Docker Compose
- An Expo-compatible mobile development environment
- Mapbox credentials for map and navigation work

The mobile app requires an Expo development build; Expo Go does not load the
native Mapbox module.

## Install

```bash
npm install
```

## Configure local services

Create the local environment file:

```bash
cp infra/.env.example infra/.env
docker compose -f infra/docker-compose.yml up -d
```

This starts:

- Postgres and PostGIS on port `5432`
- Redis on port `6379`
- LiveKit on ports `7880` and `7881`

Run migrations and the API:

```bash
npm run prisma:migrate --workspace=@ride-com/api
npm run build --workspace=@ride-com/api
npm start --workspace=@ride-com/api
```

The API uses `DATABASE_URL` and listens on `PORT` (default `3000`).

Stop local services with:

```bash
docker compose -f infra/docker-compose.yml down
```

Append `-v` to remove the Docker volumes and erase local data.

## Configure applications

Copy the example environment files:

```bash
cp apps/mobile/.env.example apps/mobile/.env
cp apps/spectator/.env.example apps/spectator/.env
```

Mobile variables:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN` | Public Mapbox token used by the mobile client |
| `MAPBOX_DOWNLOADS_TOKEN` | Secret Mapbox downloads token; build-time secret only |

Spectator variables:

| Variable | Purpose |
| --- | --- |
| `VITE_MAPBOX_ACCESS_TOKEN` | Public Mapbox token used by the spectator map |
| `VITE_WATCH_API_BASE` | API origin; leave empty for same-origin requests |

Never commit `.env` files or prefix secret credentials with `EXPO_PUBLIC_` or
`VITE_`.

Mapbox account credentials are currently a user setup gate. The project owner
must supply the required public and downloads tokens in local or EAS secrets.

## Run the applications

API:

```bash
npm start --workspace=@ride-com/api
```

Spectator:

```bash
npm run dev --workspace=@ride-com/spectator
```

Mobile Expo development build:

```bash
npm run start --workspace=@ride-com/mobile
npm run android --workspace=@ride-com/mobile
npm run ios --workspace=@ride-com/mobile
```

Native credentials, Mapbox downloads credentials, and the Android/iOS signing
setup must be provided before native builds.

## API endpoints

The API currently exposes:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health status |
| `POST` | `/rides` | Create a ride |
| `POST` | `/rides/:id/join` | Join a ride |
| `GET` | `/rides/:id` | Read a ride |
| `POST` | `/rides/:id/shares` | Create an expiring spectator share |
| `DELETE` | `/shares/:id` | Revoke a share |
| `GET` | `/watch/:token` | Read a spectator view |

## Development commands

```bash
npm test                                      # Full workspace test suite
npm run lint                                  # ESLint and 250-line file limits
npm run check:tests                           # File-to-test mapping gate
npm run utils:tracker                         # Refresh UTILS.md
npm run utils:tracker:check                   # Verify UTILS.md is current
npm run typecheck --workspaces --if-present   # TypeScript checks
```

Targeted tests can be run from each workspace:

```bash
npm test --workspace=@ride-com/api
npm test --workspace=@ride-com/mobile
npm test --workspace=@ride-com/spectator
```

## Contribution rules

- Keep a co-located test file for every code file.
- Keep source and test files below the 250-line ESLint limit.
- Check [UTILS.md](./UTILS.md) before creating a helper.
- Put reusable helpers under `utils/` and shared contracts under `interfaces/`.
- Cross-module imports must go through that module's `index.ts`.
- Keep secrets in gitignored `.env` or build-provider secret storage.
- Add a [documentation log](./docs/README.md) entry for code or behaviour
  changes.

See [AGENTS.md](./AGENTS.md) for the complete repository conventions and
commit gates.
