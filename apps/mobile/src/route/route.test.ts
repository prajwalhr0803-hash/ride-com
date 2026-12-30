import { describe, expect, it } from "vitest";

import {
  addStopToPlan,
  distanceMeters,
  emptyRoutePlan,
  failStop,
  isDuplicateStop,
  nextPendingStop,
  orderedStops,
  removeStop,
  routeWaypoints,
  setStopStatus,
  stopColor,
  stopIconName,
  stopStatusColor,
  updateStop,
  type RoutePlan,
  type RouteStop,
} from "./route";

function stop(overrides: Partial<RouteStop> & { id: string }): RouteStop {
  return {
    lat: 12.97, lng: 77.59, label: overrides.id, type: "custom",
    order: 0, priority: "normal", status: "pending", ...overrides,
  };
}

const plan: RoutePlan = {
  start: stop({ id: "s", label: "Start" }),
  end: stop({ id: "e", label: "End", lat: 13, lng: 77.6 }),
  stops: [
    stop({ id: "m2", label: "Middle 2", lat: 12.98, lng: 77.6, order: 1 }),
    stop({ id: "m1", label: "Middle 1", lat: 12.975, lng: 77.595, order: 0 }),
  ],
};

describe("route", () => {
  it("routeWaypoints returns empty for empty plan", () => {
    expect(routeWaypoints(emptyRoutePlan)).toEqual([]);
  });

  it("routeWaypoints orders start, stops, end", () => {
    const waypoints = routeWaypoints(plan);
    expect(waypoints.map((w) => w.label)).toEqual(["Start", "Middle 1", "Middle 2", "End"]);
    expect(waypoints.map((w) => w.order)).toEqual([0, 1, 2, 3]);
  });

  it("stopIconName returns correct icons", () => {
    expect(stopIconName("fuel")).toBe("Fuel");
    expect(stopIconName("food")).toBe("Wine");
    expect(stopIconName("rest")).toBe("Bed");
    expect(stopIconName("custom")).toBe("MapPin");
  });

  it("stopColor returns correct colors", () => {
    expect(stopColor("fuel")).toBe("#ff7a59");
    expect(stopColor("food")).toBe("#2438e0");
    expect(stopColor("rest")).toBe("#a6adb5");
    expect(stopColor("custom")).toBe("#a6adb5");
  });

  it("stopStatusColor follows the wireframe: urgent red, done green, pending amber", () => {
    expect(stopStatusColor({ priority: "urgent", status: "pending" })).toBe("#b91c1c");
    expect(stopStatusColor({ priority: "urgent", status: "done" })).toBe("#047857");
    expect(stopStatusColor({ priority: "normal", status: "pending" })).toBe("#b45309");
  });

  it("distanceMeters measures roughly 111 m per 0.001 degree latitude", () => {
    const meters = distanceMeters({ lat: 12.97, lng: 77.59 }, { lat: 12.971, lng: 77.59 });
    expect(meters).toBeGreaterThan(100);
    expect(meters).toBeLessThan(125);
  });

  it("isDuplicateStop blocks same placeId, nearby coords, and same label", () => {
    const stops = [stop({ id: "a", label: "Cafe", placeId: "p1" })];
    expect(isDuplicateStop(stops, { lat: 13, lng: 78, placeId: "p1" })).toBe(true);
    expect(isDuplicateStop(stops, { lat: 12.9701, lng: 77.5901 })).toBe(true);
    expect(isDuplicateStop(stops, { lat: 13, lng: 78, label: "cafe" })).toBe(true);
    expect(isDuplicateStop(stops, { lat: 13, lng: 78, label: "Other" })).toBe(false);
  });

  it("addStopToPlan appends pending stops and refuses duplicates", () => {
    const next = addStopToPlan(emptyRoutePlan, {
      id: "n", lat: 1, lng: 2, label: "New", type: "custom",
    });
    expect(next?.stops).toHaveLength(1);
    expect(next?.stops[0]).toMatchObject({ label: "New", order: 0, priority: "normal", status: "pending" });
    expect(addStopToPlan(next as RoutePlan, {
      id: "n2", lat: 1, lng: 2, label: "New", type: "custom",
    })).toBeNull();
  });

  it("updateStop patches address/due/priority in place; removeStop renumbers", () => {
    const updated = updateStop(plan, "m1", { label: "Moved", due: "09:00", priority: "urgent" });
    expect(updated.stops.find((s) => s.id === "m1")).toMatchObject({
      label: "Moved", due: "09:00", priority: "urgent", order: 0,
    });
    const removed = removeStop(plan, "m1");
    expect(removed.stops.map((s) => [s.id, s.order])).toEqual([["m2", 0]]);
  });

  it("fastest order puts urgent stops first by due time, then nearest travel", () => {
    const stops = [
      stop({ id: "far", label: "Far", lat: 13.1, lng: 77.7, order: 0 }),
      stop({ id: "u-late", label: "Urgent late", priority: "urgent", due: "12:00", lat: 12.98, lng: 77.6, order: 1 }),
      stop({ id: "near", label: "Near", lat: 12.972, lng: 77.592, order: 2 }),
      stop({ id: "u-early", label: "Urgent early", priority: "urgent", due: "09:00", lat: 12.99, lng: 77.65, order: 3 }),
      stop({ id: "done", label: "Done", status: "done", lat: 12.971, lng: 77.591, order: 4 }),
    ];
    const ordered = orderedStops({ start: null, end: null, stops }, "fastest", { lat: 12.97, lng: 77.59 });
    expect(ordered.map((s) => s.id)).toEqual(["u-early", "u-late", "near", "far"]);
  });

  it("manual order never reorders; nextPendingStop skips done stops", () => {
    const stops = [
      stop({ id: "b", order: 1 }),
      stop({ id: "a", order: 0, status: "done" }),
    ];
    const manual = orderedStops({ start: null, end: null, stops }, "manual");
    expect(manual.map((s) => s.id)).toEqual(["a", "b"]);
    expect(nextPendingStop(manual)?.id).toBe("b");
    expect(nextPendingStop([])).toBeNull();
  });

  it("setStopStatus changes only the targeted stop", () => {
    const result = setStopStatus(plan, "m1", "done");
    expect(result.stops.find((s) => s.id === "m1")?.status).toBe("done");
    expect(result.stops.find((s) => s.id === "m2")?.status).toBe("pending");
  });

  it("failStop moves the stop to the end as pending (logic 6b)", () => {
    const result = failStop(plan, "m1");
    expect(result.stops.map((s) => s.id)).toEqual(["m2", "m1"]);
    expect(result.stops.at(-1)).toMatchObject({ status: "pending", order: 1 });
  });
});
