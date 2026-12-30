# UTILS.md — utility tracker

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Regenerate: npm run utils:tracker (CI fails while this file is stale). -->
<!-- Before writing a helper: search here and reuse what exists. -->
<!-- New helpers go under a utils/ folder with a co-located test and a
<!-- one-line JSDoc purpose comment. -->

## apps/mobile/src/utils

### locationPoint.ts

- `locationPoint(fix: LocationFix, rideId: string, userId: string, seq: number, batteryPct = -1,): QueuedPoint` — Convert a GPS fix into the shared offline location-point shape.

## apps/mobile/src/utils

### mapboxSearch.ts

- `searchPlaces(accessToken: string, query: string,): Promise<PlaceResult[]>`

## apps/mobile/src/utils

### mediaControls.ts

- `mediaPlayPause(): Promise<void>` — Media control helpers that respect the architecture plan:
- `mediaNext(): Promise<void>` — Skip to the next track on the active media session (Android only).
- `mediaPrevious(): Promise<void>` — Skip to the previous track on the active media session (Android only).
- `openSpotifyJamLink(jamLink: string): Promise<void>` — Open a native Spotify Jam link. The link is handed to the Spotify app;

## apps/mobile/src/utils

### mediaSession.ts

- `isMediaSessionAvailable(): Promise<boolean>` — JS bridge to the local media-session native module: in-app transport
- `getNowPlaying(): Promise<NowPlaying | null>` — Now-playing state for the Spotify session, or null when nothing is
- `dispatchMediaTransport(action: MediaTransportAction): Promise<boolean>` — Send a transport key event to the active media session, in-app.
- `isSpotifyInstalled(): Promise<boolean>` — Whether the Spotify app is installed. Assumes yes when the native
- `isNotificationListenerEnabled(): Promise<boolean>` — Whether the user granted notification access for track-info reads.
- `openNotificationListenerSettings(): Promise<void>` — Open system Settings → Notification access for this app.

## apps/mobile/src/utils

### offlineCorridor.ts

- `corridorBounds(points: readonly LatLng[], paddingM: number = DEFAULT_CORRIDOR_PADDING_M,): GeoBounds` — Bounding box of route points padded by `paddingM` metres on every side, ready for an offline pack.
- `DEFAULT_CORRIDOR_PADDING_M` — Metres per degree of latitude (approx, good enough for corridor padding). */

## apps/mobile/src/utils

### offlineQueue.ts

- `enqueuePoint(queue: readonly QueuedPoint[], point: QueuedPoint,): QueuedPoint[]` — Stable identity of a queued point: per-rider sequence makes replays idempotent. */
- `takeBatch(queue: readonly QueuedPoint[], limit = 100,): ` — Take up to `limit` oldest queued points for one sync batch, plus the remaining queue.

## apps/mobile/src/utils

### rideLocationActions.ts

- `locateRide(options: { rideId: string | null; userId: string | null; getFix: ()` — Run ride GPS actions while keeping permission and tracking feedback visible.
- `toggleRideTracking(options: { getTracker: ()` — Toggle a ride's tracker and report start, stop, permission, or provider failures.

## apps/mobile/src/utils

### usePlaceSearch.ts

- `usePlaceSearch(accessToken: string, query: string)` — Debounces Mapbox place search and keeps stale network responses out of the UI.

## apps/mobile/src/utils

### viewerLink.ts

- `buildViewerLink(token: string, baseUrl: string = process.env.EXPO_PUBLIC_SPECTATOR_URL ?? "http://localhost:5173",): string` — Builds the spectator viewer URL for a share token: the spectator app

## apps/spectator/src/utils

### watch.ts

- `parseToken(pathname: string, search: string): string | null` — Extract the share token from /watch/<token> or ?token=<token> links.
- `isLinkGone(status: number): boolean` — True when the shared link has expired or been revoked (api says 404/410).
- `ageLabel(ageSecondsValue: number): string` — Age label for a stale marker, e.g. "12m ago". Never renders a stale fix as live.

## packages/shared/src/utils

### age.ts

- `ageSeconds(recordedAtMs: number, nowMs: number): number` — Whole seconds since a position was recorded; never negative.
- `isStale(recordedAtMs: number, nowMs: number): boolean` — True when a recorded position is too old to render as live.
