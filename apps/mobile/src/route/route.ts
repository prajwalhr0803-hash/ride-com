/** Route planning state: start, end, and ordered stops between them.
 *  Follows Uber/Google Maps pattern: start -> [stops...] -> end. */

export interface RouteStop {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: string; // fuel | food | rest | custom
  order: number;
  letter?: string; // A, B, C… displayed on the stop pin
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

/** Assign letter labels (A, B, C…) to intermediate stops in order. */
export function assignStopLetters(plan: RoutePlan): RouteStop[] {
  const stops = plan.stops ?? [];
  const sorted = [...stops].sort((a, b) => a.order - b.order);
  return sorted.map((s, i) => ({ ...s, letter: String.fromCharCode(65 + i) }));
}

/** Reorder stops by moving one index to a new index. */
export function reorderStops(plan: RoutePlan, fromIndex: number, toIndex: number): RoutePlan {
  const stops = [...plan.stops];
  const [moved] = stops.splice(fromIndex, 1);
  stops.splice(toIndex, 0, moved);
  stops.forEach((s, i) => { s.order = i; });
  return { ...plan, stops };
}

/** Maximum intermediate stops between start and destination (Google Maps allows 8). */
export const MAX_INTERMEDIATE_STOPS = 8;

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
