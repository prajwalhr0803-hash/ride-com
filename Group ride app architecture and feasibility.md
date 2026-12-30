# Group ride app: architecture and feasibility

_Draft, 27 December 2026. Assumes motorcycle group rides of 2 to 30 riders, on Android and iOS._

## Four things to change before building

| Requirement                           | Problem                                                                                                                                         | Recommendation                                                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Offline map download with Google APIs | Google Maps terms do not allow downloading or pre-caching map content. Google Places and routes also cannot be shown on another provider’s map. | Use Mapbox for map, search and navigation. If Google’s data matters more, drop offline download.                                    |
| Voice assistant controlling Spotify   | Spotify’s Developer Policy bans AI assistants and voice control of Spotify.                                                                     | Never call Spotify from the assistant. Offer basic play, pause and next through Android system media controls, after a legal check. |
| Jam mode built on the Spotify API     | Personal (development) access is capped at 5 users. Wider access requires a verified business. YouTube Music has no official public API.        | Share a native Spotify Jam link into the ride channel.                                                                              |
| Redis caching for network loss        | Redis runs on your server, which the phone cannot reach without a network.                                                                      | Cache on the phone (SQLite). Use Redis for live server state.                                                                       |

## Feasibility by requirement

| Feature                  | Verdict                          | Approach                                                      |
| ------------------------ | -------------------------------- | ------------------------------------------------------------- |
| Navigation               | Feasible, native work needed     | Android: Kotlin, Jetpack Compose, Material 3, Mapbox Maps SDK and Navigation SDK directly. React Native module alternative deprecated.     |
| Offline maps             | Feasible with Mapbox             | Download a corridor along the planned route before the ride   |
| Live tracking and beacon | Feasible                         | WebSocket, HTTP sync fallback, on-device queue                |
| Spectator mode           | Feasible                         | Expiring link to a web page                                   |
| Ride channel and roles   | Feasible                         | Socket events plus WebRTC voice (LiveKit)                     |
| Stops and restaurants    | Feasible                         | Search along route, plus stops added by riders                |
| SOS                      | Feasible, platform limits        | Data first, SMS fallback                                      |
| 2 km separation alert    | Feasible                         | Distance along route, with hysteresis                         |
| Pullover button          | Easy                             | One large button that broadcasts an event                     |
| Earphone invocation      | Partial                          | Depends on platform, see below                                |
| Scenic route             | Custom work                      | No ready-made scenic option to rely on; use curated waypoints |
| AR navigation            | Feasible, low value while riding | Last phase, only when stopped                                 |

## Architecture

```
Android app (Kotlin, Jetpack Compose, Material 3)
  SQLite: route, offline queue, last known riders
  Mapbox Maps SDK + Navigation SDK: map, routing, turn-by-turn, waypoint arrival
     |-- WebSocket / HTTPS --> API (NestJS, TypeScript)
     |                           |-- Postgres + PostGIS (rides, history)
     |                           |-- Redis (positions, pub/sub, tool cache)
     |                           |-- Map, search and traffic APIs
     |-- WebRTC --------------> LiveKit (ride voice channel)
     |-- WebSocket -----------> Gemini Live API (short-lived token from API)

Spectator web page -- HTTPS --> API (expiring link)
```

Android-first with Jetpack Compose and Material 3. Keep every API secret on the server; Mapbox access token injected at build time only.

## Maps, navigation and offline

- Download map tiles and the planned route at ride creation, over Wi-Fi where possible. Prompt every member to do the same before the start.
- Offline rerouting needs routing data as well as map tiles. Test this early with the network off.
- Mapbox has no dedicated motorcycle routing profile. Ride your real roads with it before committing, especially if your riders are in India, where Google offers a two-wheeler mode.
- For scenic routes, store curated waypoints and popular ride segments, then route through them. Valhalla or GraphHopper are options if you want your own motorcycle costing later.
- If you choose Google instead, its React Native Navigation SDK is described as beta, and only limited data may be cached (place IDs, and coordinates for up to 30 days).

## Live tracking and beacon

| Network                | Transport                            | Send interval (starting point)                 |
| ---------------------- | ------------------------------------ | ---------------------------------------------- |
| Good                   | WebSocket                            | Every 2 to 3 s while moving, 30 s when stopped |
| Weak or socket blocked | HTTPS sync with batched points       | Every 10 to 15 s                               |
| None                   | Queue in SQLite, replay on reconnect | Record every 5 s                               |

- Each point carries ride ID, user ID, device time, sequence number, speed, heading, accuracy and battery.
- Events (SOS, pullover, stop added) have unique IDs, so retries do not duplicate them and reconnecting phones can ask for what they missed.
- Show the age of every marker. A stale position must never look live.
- Share location only during an active ride, and stop automatically when it ends.
- Test background tracking on phones from several makers, since aggressive battery saving can kill it.

### Separation alert

1. Project each rider’s position onto the planned route.
2. Sort riders by progress and measure the gap between neighbours, so a long but connected group does not alarm.
3. Alert when a gap stays above 2 km for about 20 s. Clear it below 1.5 km.
4. If a position is older than 30 s, say _lost contact_ with the last seen time instead of guessing a distance.
5. Pause the alert for riders who marked a fuel or food stop.

### Pullover and SOS

- **Pullover:** one glove-sized button. Others get a spoken cue and a map pin.
- **SOS:** hold to trigger, with a short cancel countdown. Send over socket and HTTPS at once, notify riders and emergency contacts, and keep retrying.
- **Without data:** fall back to SMS with coordinates. Android needs the SMS permission approved by Play review; iOS only lets you open a pre-filled message that the user sends. Without any cellular signal, neither works, and the app should say so.
- SOS must never depend on the voice assistant or an AI model.

## Ride channel and ride creator

- The creator sets the route and stops, invites by code or QR, assigns a lead and a sweep, and can remove members.
- Members can suggest stops. Only the creator or lead changes the group route.
- The channel holds text, events and a voice intercom. Test intercom with music on real helmet headsets: opening a Bluetooth microphone often lowers music quality.

## Spectator mode

A member shares an expiring link, and family or friends follow them in a browser without the app or a login.

1. The member taps **Share live location** and picks how long: 1 hour, 4 hours, until the ride ends, or a custom time.
2. The app opens the phone’s share sheet with the link.
3. The viewer sees a map with the member’s position, ride status and time of the last update.

The link ends at the chosen time or when the ride ends, whichever comes first. It shows only the member who shared it. A group view, if added, should include only riders who agree to be visible.

The page shows an SOS banner and marks a stale position with its age. It sends no notifications, so viewers see changes only while the page is open.

### Access and privacy

- Use a long random token, store only its hash, and check expiry on the server at every request.
- Anyone holding the link can view it, so show the member how many are watching and give them a **Stop sharing** button.

### What to build

- A small web viewer using Mapbox GL JS that refreshes every 15 s.
- `POST /rides/{id}/shares`, `DELETE /shares/{id}`, `GET /watch/{token}`.

## Voice assistant

### Invocation from earphones

| Method                                    | Android                                                          | iOS                                                               |
| ----------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| Large on-screen button                    | Works                                                            | Works                                                             |
| Headset media button                      | Unreliable, the music app usually receives it                    | Unreliable for the same reason                                    |
| Long press voice button                   | Possible if the user sets your app as default assistant          | Opens Siri                                                        |
| Siri phrase via App Intents               | Not applicable                                                   | Works for defined actions                                         |
| On-device wake word during an active ride | Possible with a foreground service started while the app is open | Possible only while your audio session stays active; prototype it |

Start with the button and a wake word that listens only during a ride. While the intercom is open, the wake word can use the same microphone stream, and assistant audio should be muted to other riders. Test with wind noise at speed.

### Pipeline

1. On-device matching handles fixed commands: pause, next, pullover, mute. These work offline and respond at once.
2. Everything else opens a Gemini Live session (`gemini-3.8-live` at the time of writing), using a short-lived token from your API.
3. The model returns function calls. The app runs device tools; the API runs server tools.
4. The assistant reads back any change to a route or stop and waits for a yes.

MCP is optional here. It helps if the server tools will be reused by other agents, but in-app actions should be plain function calls to avoid an extra hop.

### Tools

| Tool                                | Runs on                            | Needs confirmation |
| ----------------------------------- | ---------------------------------- | ------------------ |
| `add_stop`                          | Server                             | Yes                |
| `find_places_along_route`           | Server                             | No                 |
| `get_traffic_ahead`                 | Server                             | No                 |
| `change_route` (fastest, scenic)    | Server                             | Yes                |
| `media_control` (play, pause, next) | Phone, Android only for other apps | No                 |
| `broadcast_pullover`                | Phone and server                   | No                 |

Traffic rerouting should be proactive and not need a model: the server checks the remaining route every few minutes and suggests a change when the saving is large.

### Caching

A semantic cache is risky here. _Avoid the highway_ and _take the highway_ look similar, and answers depend on place and time. With live audio there is also no text to match before the model hears the request, unless you add on-device transcription.

- Cache exact tool calls, keyed by tool, parameters and map area: traffic for 2 minutes, weather for 15.
- Never cache actions such as adding a stop or pausing music.
- Check the map provider’s storage terms before caching any place or route result.
- Measure real repeat rates before adding semantic matching.

## Music and jam

- **Jam:** the host starts a Jam in Spotify and pastes the link into the ride. Members tap to join. Spotify’s own account rules apply.
- **YouTube Music:** open it by link. Do not build on unofficial APIs.
- **Controls:** Android can send play, pause and next to whichever app is playing. iOS does not let one app control another app’s playback this way.
- **Choosing a song by voice:** leave it out.

## AR navigation

A camera view on a handlebar mount competes with the road, drains battery, heats the phone, and vibration can damage phone cameras. Enable the toggle only below walking speed, for finding a meeting point or parking. ARCore’s Geospatial API through ViroReact is the first thing to prototype, and its accuracy depends on local coverage.

## Data model and API

| Table             | Main fields                                              |
| ----------------- | -------------------------------------------------------- |
| `users`           | id, google_sub, name, emergency_contacts                 |
| `rides`           | id, creator_id, status, join_code, route geometry        |
| `ride_members`    | ride_id, user_id, role, joined_at                        |
| `stops`           | ride_id, place_id, type, position, added_by              |
| `location_points` | ride_id, user_id, recorded_at, seq, position             |
| `ride_events`     | id, ride_id, user_id, type, payload, created_at          |
| `share_links`     | id, ride_id, user_id, token_hash, expires_at, revoked_at |

- REST: `POST /auth/google`, `POST /rides`, `POST /rides/{id}/join`, `POST /rides/{id}/sync`, `POST /assistant/token`, `POST /tools/{name}`.
- Socket events: `position`, `member_status`, `sos`, `pullover`, `separation`, `route_updated`, `stop_added`.
- Login: Google OAuth 2.0 with PKCE, verified on the server. On iOS, plan to offer Sign in with Apple too, to meet App Store rules.
- Keep raw location points for a short, stated period, then delete or simplify them.

## Build order

1. **Prototypes of the risks:** offline navigation, background tracking, earphone wake word.
2. **First release:** login, rides, live tracking, navigation, separation, pullover, SOS.
3. **Group features:** offline download, stops and restaurants, voice channel, spectator mode.
4. **Assistant and music:** tool calls, then wake word, then Jam links.
5. **Extras:** scenic routes, AR.

## Decisions for you

- Is offline download more important than Google’s maps and places?
- Android first, or both platforms at launch?
- Is this a personal project for friends or a public product? This affects map costs, Spotify access and privacy work.

## Sources to recheck

- [Google Places policies on caching](https://developers.google.com/maps/documentation/places/android-sdk/policies)
- [Google Maps React Native Navigation SDK](https://github.com/googlemaps/react-native-navigation-sdk)
- [Spotify Developer Policy](https://developer.spotify.com/policy)
- [Spotify tier changes, December 2026](https://apievangelist.com/2026/12/14/spotify-redraws-its-developer-platform-as-personal-business-and-partner-tiers/)
- [Gemini Live API](https://ai.google.dev/gemini-api/docs/live)
