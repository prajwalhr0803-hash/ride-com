import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useStopFlow } from "./useStopFlow";
import type { RoutePlan } from "../route/route";

afterEach(cleanup);

const route: RoutePlan = {
  start: null,
  end: null,
  stops: [
    { id: "far", lat: 13.1, lng: 77.7, label: "Far", type: "custom", order: 0, priority: "normal", status: "pending" },
    { id: "urgent", lat: 12.99, lng: 77.65, label: "Urgent", type: "custom", order: 1, priority: "urgent", status: "pending", due: "09:00" },
  ],
};

function renderFlow(overrides: Partial<Parameters<typeof useStopFlow>[0]> = {}) {
  const onAddStop = vi.fn();
  const onSelectDestination = vi.fn();
  const hook = renderHook(() =>
    useStopFlow({
      route,
      origin: { lat: 12.97, lng: 77.59 },
      onAddStop,
      onSelectDestination,
      ...overrides,
    }),
  );
  return { ...hook, onAddStop, onSelectDestination };
}

describe("useStopFlow", () => {
  it("preview defaults to Fastest: urgent first, done excluded", () => {
    const { result } = renderFlow();
    expect(result.current.previewStops.map((s) => s.id)).toEqual(["urgent", "far"]);
    expect(result.current.orderMode).toBe("fastest");
  });

  it("manual order keeps the rider's order in preview", () => {
    const { result } = renderFlow();
    act(() => result.current.onOrderModeChange("manual"));
    expect(result.current.previewStops.map((s) => s.id)).toEqual(["far", "urgent"]);
  });

  it("adding a candidate forwards a stop input and remembers the search", () => {
    const { result, onAddStop } = renderFlow();
    act(() =>
      result.current.onAddStopCandidate({
        lat: 12.98, lng: 77.6, label: "Acme, MG Road", placeId: "p1", customer: "Acme",
      }),
    );
    expect(onAddStop).toHaveBeenCalledWith({
      lat: 12.98, lng: 77.6, type: "custom", label: "Acme",
      placeId: "p1", address: "Acme, MG Road", customer: "Acme",
    });
    expect(result.current.recentSearches).toHaveLength(1);
  });

  it("pin drop adds a Dropped pin candidate and exits pin mode", () => {
    const { result, onAddStop } = renderFlow();
    act(() => result.current.onDropPinRequest());
    expect(result.current.pinDropMode).toBe(true);
    act(() => result.current.onPinDropped(13, 77.6));
    expect(result.current.pinDropMode).toBe(false);
    expect(onAddStop).toHaveBeenCalledWith(expect.objectContaining({ label: "Dropped pin", lat: 13, lng: 77.6 }));
  });

  it("start navigation selects the next pending stop in preview order", () => {
    const { result, onSelectDestination } = renderFlow();
    act(() => result.current.onStartNavigationToNextStop());
    expect(onSelectDestination).toHaveBeenCalledWith([77.65, 12.99]);
  });
});
