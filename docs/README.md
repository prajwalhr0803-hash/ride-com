# ride-com docs

Living documentation for the group ride app monorepo.

## The rule

Every commit that changes code or behaviour carries a docs entry, written as
part of the commit itself:

1. Add `docs/log/<YYYY-MM-DD>-<slug>.md` using the template below.
2. Add a row to the Log index here, newest first.

No code or behaviour change lands without one.

## Entry template

    # <title>

    **Commit:** <short hash> · **Date:** <YYYY-MM-DD> · **Feature:** <what was worked on>

    ## What was completed
    <bullets — the outcome, not the process>

    ## How the code works
    <prose — the mechanics a reader needs to modify it safely>

    ## Where it lives
    <path — what is there>

## Log index

| Date | Entry | Commit |
| --- | --- | --- |
| 2026-12-30 | [SOS/pullover member alerts + colored toasts, viewer invite, panel collapse fix](log/2026-12-30-alert-toasts-viewer-invite.md) | this commit |
| 2026-12-30 | [Bottom bar removal, safety row, GPS recenter, Spotify card rebuild](log/2026-12-30-safety-row-spotify-controls.md) | this commit |
| 2026-12-30 | [Sequential stop navigation — one by one, arrival choice](log/2026-12-30-sequential-stop-navigation.md) | this commit |
| 2026-12-30 | [Google-style route panel (no drawers) + in-app Spotify control](log/2026-12-30-google-style-route-panel-spotify.md) | this commit |
| 2026-12-30 | [Wireframe multi-stop flow — search, edit list, preview](log/2026-12-30-wireframe-multistop-flow.md) | this commit |
| 2026-12-29 | [Google Maps light theme, unified search/add-stop, SOS/pullover rideId fix](log/2026-12-29-gmaps-light-unified-search.md) | this commit |
| 2026-12-29 | [Mobile UI fixes — Spotify layout, navigation layout, add-stops visibility](log/2026-12-29-mobile-ui-fixes-spotify-layout.md) | this commit |
| 2026-12-29 | [Spotify / YouTube Music integration via Android system controls](log/2026-12-29-spotify-media-controls.md) | this commit |
| 2026-12-29 | [UI/UX refactor — GM3 replication, big-arrow guidance](log/2026-12-29-gm3-ui-refactor.md) | this commit |
| 2026-12-28 | [Mobile map-shell controls — stop mode, toast feedback, GPS recenter](log/2026-12-28-mobile-map-shell-controls.md) | this commit |
| 2026-12-28 | [Mobile map-shell polish — bezel buttons, icon download, same-size icons, pin in search](log/2026-12-28-mobile-map-shell-polish.md) | this commit |
| 2026-12-28 | [Live navigation guidance and route alternatives](log/2026-12-28-live-navigation-guidance-and-alternatives.md) | this commit |
| 2026-12-28 | [Live navigation camera controls](log/2026-12-28-live-navigation-camera-controls.md) | this commit |
| 2026-12-28 | [Readable colored map style](log/2026-12-28-readable-map-style.md) | this commit |
| 2026-12-28 | [Mapbox viewport and status bar layout](log/2026-12-28-mapbox-viewport-status-bar.md) | this commit |
| 2026-12-28 | [Map search, live tracking, and startup recovery](log/2026-12-28-map-search-live-tracking.md) | `1531ee8` |
| 2026-12-28 | [Mobile UI/UX redesign — login and create/join rides](log/2026-12-28-mobile-ui-redesign.md) | uncommitted |
| 2026-12-28 | [Google OAuth native client IDs](log/2026-12-28-google-oauth-native-clients.md) | uncommitted |
| 2026-12-28 | [Mapbox ride navigation](log/2026-12-28-mapbox-ride-navigation.md) | uncommitted |
| 2026-12-28 | [Mobile UI polish](log/2026-12-28-mobile-ui-polish.md) | this commit |
| 2026-12-28 | [Mobile stops UI (list + add)](log/2026-12-28-mobile-stops.md) | `0408f59` |
| 2026-12-28 | [SOS endpoint and mobile SOS button](log/2026-12-28-sos.md) | `5d0292c` |
| 2026-12-28 | [Mobile login, ride setup, sync and pullover](log/2026-12-28-mobile-login-ride.md) | `df301e9` |
| 2026-12-28 | [Wire device GPS into the mobile shell](log/2026-12-28-gps-wiring.md) | `b6b7b1d` |
| 2026-12-28 | [Ride stops suggested by members](log/2026-12-28-stops.md) | `f73ab25` |
| 2026-12-27 | [2 km separation alert with hysteresis](log/2026-12-27-separation-alert.md) | `eb38668` |
| 2026-12-27 | [Pullover button endpoint with WebSocket broadcast](log/2026-12-27-pullover-button.md) | `db0da6a` |
| 2026-12-27 | [Auth guard on ride and share endpoints](log/2026-12-27-auth-guard-endpoints.md) | `95b4fd9` |
| 2026-12-27 | [Live tracking sync endpoint (POST /rides/{id}/sync)](log/2026-12-27-live-tracking-sync.md) | `444fc59` |
| 2026-12-27 | [WebSocket live tracking gateway](log/2026-12-27-live-tracking-gateway.md) | `02e26bd` |
| 2026-12-27 | [Google OAuth login endpoint (POST /auth/google)](log/2026-12-27-google-oauth-login.md) | `eb9f0ff` |
| 2026-12-27 | [On-device wake-word detector that only listens during a ride](log/2026-12-27-wake-word-detector.md) | `4e451fc` |
| 2026-12-27 | [Background location tracker queued to SQLite store](log/2026-12-27-background-location-tracker.md) | `66dbe98` |
| 2026-12-27 | [Mobile scaffold (Expo dev build, EAS)](log/2026-12-27-mobile-scaffold.md) | this commit |
| 2026-12-27 | [Spectator viewer + share links](log/2026-12-27-spectator-and-shares.md) | this commit |
| 2026-12-27 | [Infra + API scaffold (step 3)](log/2026-12-27-infra-and-api.md) | this commit |
| 2026-12-27 | [Monorepo scaffold + enforcement gates](log/2026-12-27-monorepo-scaffold.md) | `62629f2` |
| 2026-12-27 | [Architecture and feasibility document](log/2026-12-27-architecture-doc.md) | `b594d4d` |

## Environment (machine setup, not repo code)

- Skills: `@prajwalraopersonal/agent-skills` 0.4.0 — 50 skills installed to
  `~/.agents/skills`, `~/.config/opencode/skills`, `~/.claude/skills`; RTK
  plugin and hook registered.
- Remote: public GitHub repo `prajwalhr0803-hash/ride-com`, branch `main`.
- Branch protection on `main`: required status check `test` with
  `enforce_admins` — a push is held until CI passes and rejected when it
  fails (verified with a deliberately failing test, GH006). Escape hatch:
  `gh api -X DELETE repos/:owner/ride-com/branches/main/protection`.
