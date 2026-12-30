import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSequentialStops } from "./useSequentialStops";
import type { RouteStop } from "../route/route";

afterEach(cleanup);

function stop(id: string, lat: number, lng: number, order: number, status: RouteStop["status"] = "pending"): RouteStop {
  return { id, lat, lng, label: id, type: "custom", order, priority: "normal", status };
}

const stops: RouteStop[] = [
  stop("first", 12.98, 77.6, 0),
  stop("second", 13.0, 77.65, 1),
  stop("third", 13.05, 77.7, 2),
];

function renderSeq(overrides: Partial<Parameters<typeof useSequentialStops>[0]> = {}) {
  const deps = {
    stops,
    previewStops: stops,
    position: { lat: 12.97, lng: 77.59 },
    onSetStopStatus: vi.fn(),
    onSelectDestination: vi.fn(),
    onClearRoute: vi.fn(),
    onNavigationActiveChange: vi.fn(),
    ...overrides,
  };
  const hook = renderHook((props: typeof deps) => useSequentialStops(props), {
    initialProps: deps,
  });
  return { ...hook, deps };
}

describe("useSequentialStops", () => {
  it("starts navigation to the first stop in preview order and marks it active", () => {
    const { result, deps } = renderSeq();
    act(() => result.current.startNavigation());
    expect(deps.onSetStopStatus).toHaveBeenCalledWith("first", "active");
    expect(deps.onSelectDestination).toHaveBeenCalledWith([77.6, 12.98]);
    expect(result.current.activeStop?.id).toBe("first");
  });

  it("detects arrival within 50 m of the active stop", () => {
    const { result, rerender, deps } = renderSeq();
    act(() => result.current.startNavigation());
    rerender({ ...deps, position: { lat: 12.9802, lng: 77.6002 } });
    expect(result.current.arrivedStop?.id).toBe("first");
    expect(deps.onNavigationActiveChange).toHaveBeenCalledWith(false);
  });

  it("proceed marks the stop done and routes to the next stop in order", () => {
    const { result, deps } = renderSeq();
    act(() => result.current.startNavigation());
    act(() => result.current.markArrived());
    expect(result.current.arrivedStop?.id).toBe("first");
    expect(result.current.nextStop?.id).toBe("second");
    act(() => result.current.proceedToNextStop());
    expect(deps.onSetStopStatus).toHaveBeenCalledWith("first", "done");
    expect(deps.onSetStopStatus).toHaveBeenCalledWith("second", "active");
    expect(deps.onSelectDestination).toHaveBeenLastCalledWith([77.65, 13.0]);
    expect(result.current.activeStop?.id).toBe("second");
  });

  it("ending at a stop leaves it pending and clears the route", () => {
    const { result, deps } = renderSeq();
    act(() => result.current.startNavigation());
    act(() => result.current.markArrived());
    act(() => result.current.endNavigation());
    expect(deps.onSetStopStatus).toHaveBeenCalledWith("first", "pending");
    expect(deps.onClearRoute).toHaveBeenCalledOnce();
    expect(result.current.activeStop).toBeNull();
    expect(result.current.arrivedStop).toBeNull();
  });

  it("proceeding past the last stop completes the day (no next stop)", () => {
    const lastOnly = [stops[0]];
    const { result, deps } = renderSeq({ stops: lastOnly, previewStops: lastOnly });
    act(() => result.current.startNavigation());
    act(() => result.current.markArrived());
    expect(result.current.nextStop).toBeNull();
    act(() => result.current.proceedToNextStop());
    expect(deps.onSetStopStatus).toHaveBeenCalledWith("first", "done");
    expect(deps.onSelectDestination).toHaveBeenCalledTimes(1);
    expect(deps.onClearRoute).toHaveBeenCalledOnce();
    expect(result.current.arrivedStop).toBeNull();
  });
});
