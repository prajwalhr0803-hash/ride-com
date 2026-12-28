import { describe, expect, it } from "vitest";

import {
  emptyRoutePlan,
  type RoutePlan,
  routeWaypoints,
  stopColor,
  stopIconName,
  type RouteStop,
} from "./route";

describe("route", () => {
  it("routeWaypoints returns empty for empty plan", () => {
    expect(routeWaypoints(emptyRoutePlan)).toEqual([]);
  });

  it("routeWaypoints orders start, stops, end", () => {
    const plan: RoutePlan = {
      start: {
        id: "s",
        lat: 1,
        lng: 2,
        label: "Start",
        type: "custom",
        order: 0,
      },
      end: {
        id: "e",
        lat: 3,
        lng: 4,
        label: "End",
        type: "custom",
        order: 0,
      },
      stops: [
        { id: "m2", lat: 2, lng: 3, label: "Middle 2", type: "custom", order: 1 },
        { id: "m1", lat: 1.5, lng: 2.5, label: "Middle 1", type: "custom", order: 0 },
      ],
    };
    const waypoints = routeWaypoints(plan);
    expect(waypoints.map((w) => w.label)).toEqual([
      "Start",
      "Middle 1",
      "Middle 2",
      "End",
    ]);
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

  it("RouteStop type has required fields", () => {
    const stop: RouteStop = {
      id: "x",
      lat: 1,
      lng: 2,
      label: "Test",
      type: "fuel",
      order: 0,
    };
    expect(stop.id).toBe("x");
    expect(stop.type).toBe("fuel");
  });
});
