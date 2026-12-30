# Wireframe multi-stop flow — search, edit list, preview

**Commit:** this commit · **Date:** 2026-12-30 · **Feature:** multi-stop add/edit/preview rebuilt from the "Maps for field agents" wireframes

## What was completed
- Removed the old multi-stop implementation completely: the unified search
  card's stop mode + stop-name field (`DestinationSearch`), the GPS-fix
  `StopsView` overlay, the letter-badge `StopListPanel`, the
  single-destination `RoutePreview`, and long-press-adds-stop outside
  pin-drop mode.
- Add a stop (Search wireframe): full sheet with Customers / Addresses /
  Nearby tabs, per-result distance, `+ Add`, already-in-route places shown
  as disabled `Added` (duplicates blocked), recent searches, and
  "Drop a pin on the map" for no-match cases.
- Edit route (Stops wireframe): numbered stop cards with urgent `!` and
  due/“Any time”, move-up, inline edit (address, due time, Normal/Urgent
  priority), delete with confirmation, `+ Add stop`, and Preview route.
- Route preview (Preview + Logic wireframes): ordered pending stops with
  ETA/distance, total time·distance, Fastest vs Keep-my-order toggle,
  Edit stops / Start navigation (navigates to the next pending stop).
- Stop model now carries `priority`, `status`, `due`, `placeId`, `address`,
  `customer`; ordering/dedupe helpers live in `route.ts`.

## How the code works
- Flow state lives in `useStopFlow` (sheet presentation, pin-drop mode,
  recent searches capped at 5, order mode). `StopFlowSheets` presents the
  three sheets in order: Edit route → Add a stop → Route preview.
- Fastest order (`orderStopsFastest`): urgent stops first by due time,
  then nearest-neighbour shortest travel from the rider. Keep-my-order
  never reorders. Preview ETAs use straight-line legs at a 30 km/h
  planning average until routed legs exist.
- Duplicates are detected by placeId, ≤50 m distance, or identical label
  (`isDuplicateStop`) both in the search UI (`Added` state) and in
  `routeStopHandlers.handleAddStop` before the API call.
- Customers tab = Mapbox POI results (customer name = first place_name
  segment); Addresses = non-POI results; Nearby = all results sorted by
  haversine distance. There is no customer directory in the data yet.
- Add persists via the existing stops API (lat/lng/type/label/placeId).
  Edit/move/delete are local planning changes — the API has no stop
  update/delete endpoints, and due/priority/status are not persisted.
  `failStop` implements logic 6b (move to end as pending) in the model;
  the Stop detail/tasks screen is a follow-up.

## Where it lives
- `apps/mobile/src/components/AddStopSearch.tsx` — Add a stop sheet
- `apps/mobile/src/components/StopListPanel.tsx` — Edit route list
- `apps/mobile/src/components/RoutePreview.tsx` — Route preview
- `apps/mobile/src/components/StopFlowSheets.tsx` — the three sheets
- `apps/mobile/src/app/useStopFlow.ts`, `routeStopHandlers.ts` — flow state + handlers
- `apps/mobile/src/route/route.ts` — stop model, dedupe, ordering, next-pending
