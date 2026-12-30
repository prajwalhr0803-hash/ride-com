/** Route planning state: start, end, and ordered stops between them.
 *  Wireframe logic (Maps for field agents): a stop is
 *  {id, address, due, priority, status}; the next stop is the first
 *  pending one. Due/priority/status/order are local planning state —
 *  the stops API persists only position/label/type/placeId. */

export type StopPriority = "normal" | "urgent";
export type StopStatus = "pending" | "active" | "done" | "failed";
export type StopOrderMode = "fastest" | "manual";

export interface RouteStop {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: string; // fuel | food | rest | custom
  order: number;
  placeId?: string;
  address?: string;
  customer?: string;
  due?: string; // "HH:MM" local time, unset = any time
  priority: StopPriority;
  status: StopStatus;
}

export interface RoutePlan {
  start: RouteStop | null;
  end: RouteStop | null;
  stops: RouteStop[]; // ordered between start and end
}

export const emptyRoutePlan: RoutePlan = {
  start: null,
  end: null,
  stops: [],
};

/** Build the full ordered waypoint list: start -> stops... -> end. */
export function routeWaypoints(plan: RoutePlan): RouteStop[] {
  const waypoints: RouteStop[] = [];
  if (plan.start) waypoints.push({ ...plan.start, order: 0 });
  const sorted = [...plan.stops].sort((a, b) => a.order - b.order);
  sorted.forEach((s, i) => waypoints.push({ ...s, order: i + 1 }));
  if (plan.end) waypoints.push({ ...plan.end, order: sorted.length + 1 });
  return waypoints;
}

/** Reorder stops by moving one index to a new index. */
export function reorderStops(plan: RoutePlan, fromIndex: number, toIndex: number): RoutePlan {
  const stops = plan.stops.map((s) => ({ ...s }));
  const [moved] = stops.splice(fromIndex, 1);
  stops.splice(toIndex, 0, moved);
  stops.forEach((s, i) => { s.order = i; });
  return { ...plan, stops };
}

/** Maximum intermediate stops between start and destination (Google Maps allows 8). */
export const MAX_INTERMEDIATE_STOPS = 8;

/** Great-circle distance in meters between two lat/lng points. */
export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Two stops are the same place when they share a placeId, sit within
 *  50 m, or carry the same address label (wireframe: block duplicates). */
export function isDuplicateStop(
  stops: RouteStop[],
  candidate: { lat: number; lng: number; placeId?: string; label?: string },
): boolean {
  return stops.some((stop) => {
    if (candidate.placeId && stop.placeId === candidate.placeId) return true;
    if (distanceMeters(stop, candidate) <= 50) return true;
    return (
      !!candidate.label &&
      !!stop.label &&
      stop.label.trim().toLowerCase() === candidate.label.trim().toLowerCase()
    );
  });
}

/** Append a stop unless it duplicates an existing one or the plan is full.
 *  Returns the new plan, or null when the stop was refused. */
export function addStopToPlan(
  plan: RoutePlan,
  stop: Omit<RouteStop, "order" | "priority" | "status"> &
    Partial<Pick<RouteStop, "priority" | "status">> & { order?: number },
): RoutePlan | null {
  if (plan.stops.length >= MAX_INTERMEDIATE_STOPS) return null;
  if (isDuplicateStop(plan.stops, stop)) return null;
  const next: RouteStop = {
    priority: "normal",
    status: "pending",
    ...stop,
    order: plan.stops.length,
  };
  return { ...plan, stops: [...plan.stops, next] };
}

/** Patch one stop (edit address/due/priority) keeping its place in line. */
export function updateStop(
  plan: RoutePlan,
  id: string,
  patch: Partial<Pick<RouteStop, "label" | "address" | "due" | "priority" | "customer">>,
): RoutePlan {
  return {
    ...plan,
    stops: plan.stops.map((s) => (s.id === id ? { ...s, ...patch } : s)),
  };
}

/** Set one stop's status (pending/active/done/failed) in place. */
export function setStopStatus(plan: RoutePlan, id: string, status: StopStatus): RoutePlan {
  return {
    ...plan,
    stops: plan.stops.map((s) => (s.id === id ? { ...s, status } : s)),
  };
}

/** Remove one stop and renumber the rest. */
export function removeStop(plan: RoutePlan, id: string): RoutePlan {
  const stops = plan.stops
    .filter((s) => s.id !== id)
    .map((s, i) => ({ ...s, order: i }));
  return { ...plan, stops };
}

/** Wireframe ordering: urgent stops first (earliest due time first, then
 *  any-time urgents in manual order), then the rest by shortest travel
 *  (nearest-neighbour from the origin). Done/failed stops never order. */
export function orderStopsFastest(
  stops: RouteStop[],
  origin?: { lat: number; lng: number } | null,
): RouteStop[] {
  const pending = stops
    .filter((s) => s.status === "pending" || s.status === "active")
    .sort((a, b) => a.order - b.order);
  const urgent = pending
    .filter((s) => s.priority === "urgent")
    .sort((a, b) => (a.due ?? "99:99").localeCompare(b.due ?? "99:99") || a.order - b.order);
  const rest = pending.filter((s) => s.priority !== "urgent");
  const ordered = [...urgent];
  let from = origin ?? urgent.at(-1) ?? null;
  const pool = [...rest];
  while (pool.length > 0) {
    if (!from) {
      ordered.push(pool.shift() as RouteStop);
      from = ordered.at(-1) ?? null;
      continue;
    }
    let best = 0;
    for (let i = 1; i < pool.length; i += 1) {
      if (distanceMeters(from, pool[i]) < distanceMeters(from, pool[best])) best = i;
    }
    const [next] = pool.splice(best, 1);
    ordered.push(next);
    from = next;
  }
  return ordered.map((s, i) => ({ ...s, order: i }));
}

/** Stops in display order for the chosen mode; manual keeps the rider's order. */
export function orderedStops(
  plan: RoutePlan,
  mode: StopOrderMode,
  origin?: { lat: number; lng: number } | null,
): RouteStop[] {
  const manual = [...plan.stops].sort((a, b) => a.order - b.order);
  return mode === "fastest" ? orderStopsFastest(manual, origin) : manual;
}

/** The next stop to navigate to: first pending/active stop in order. */
export function nextPendingStop(stops: RouteStop[]): RouteStop | null {
  return (
    [...stops].sort((a, b) => a.order - b.order)
      .find((s) => s.status === "pending" || s.status === "active") ?? null
  );
}

/** Could-not-complete (logic 6b): back to pending at the end of the list. */
export function failStop(plan: RoutePlan, id: string): RoutePlan {
  const stops = plan.stops
    .filter((s) => s.id !== id)
    .map((s) => ({ ...s }));
  const failed = plan.stops.find((s) => s.id === id);
  if (!failed) return plan;
  stops.push({ ...failed, status: "pending", order: stops.length });
  stops.forEach((s, i) => { s.order = i; });
  return { ...plan, stops };
}

/** Icon name (lucide) for a stop type. */
export function stopIconName(type: string): string {
  switch (type) {
    case "fuel": return "Fuel";
    case "food": return "Wine";
    case "rest": return "Bed";
    default: return "MapPin";
  }
}

/** Color for a stop type (measured contrast against dark bg). */
export function stopColor(type: string): string {
  switch (type) {
    case "fuel": return "#ff7a59";
    case "food": return "#2438e0";
    case "rest": return "#a6adb5";
    default: return "#a6adb5";
  }
}

/** Wireframe stop colors: urgent red, done green, pending amber. */
export function stopStatusColor(stop: Pick<RouteStop, "priority" | "status">): string {
  if (stop.status === "done") return "#047857";
  if (stop.priority === "urgent") return "#b91c1c";
  if (stop.status === "failed") return "#6b7280";
  return "#b45309";
}
