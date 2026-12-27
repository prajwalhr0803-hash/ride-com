# infra

Local services for ride-com, per the plan document's Recommendation column:
Postgres+PostGIS (rides, history), Redis (live server state only), LiveKit
(ride voice intercom).

## Run

```bash
cp infra/.env.example infra/.env
docker compose -f infra/docker-compose.yml up -d
```

Services: Postgres+PostGIS on `5432`, Redis on `6379`, LiveKit on
`7880`/`7881`/`50000udp` (dev key/secret from `livekit.yaml` + env).

Then migrate and start the API:

```bash
DATABASE_URL=postgresql://ridecom:ridecom@localhost:5432/ridecom \
  npm run prisma:migrate --workspace=@ride-com/api
npm run build --workspace=@ride-com/api
DATABASE_URL=postgresql://ridecom:ridecom@localhost:5432/ridecom \
  npm start --workspace=@ride-com/api
```

Stop: `docker compose -f infra/docker-compose.yml down`
(add `-v` to wipe data volumes).
