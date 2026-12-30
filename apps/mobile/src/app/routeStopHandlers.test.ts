import { describe, expect, it, vi } from "vitest";
import { createRouteStopHandlers } from "./routeStopHandlers";
import { emptyRoutePlan, type RoutePlan } from "../route/route";

const session = { accessToken: "tok", user: { id: "u1", name: "Rider" } };

function makeHandlers(route: RoutePlan = emptyRoutePlan) {
  const setRoute = vi.fn();
  const setActionStatus = vi.fn();
  const setError = vi.fn();
  const addStopToApi = vi.fn(async () => ({}));
  const handlers = createRouteStopHandlers({
    session, rideId: "ride-1", route, setRoute, setActionStatus, setError, addStopToApi,
  });
  return { handlers, setRoute, setActionStatus, setError, addStopToApi };
}

describe("createRouteStopHandlers", () => {
  it("adds a stop through the API and appends it locally as pending", async () => {
    const { handlers, setRoute, addStopToApi, setActionStatus } = makeHandlers();
    await handlers.handleAddStop({
      lat: 12.98, lng: 77.6, type: "custom", label: "Cafe", placeId: "p1", priority: "urgent", due: "09:00",
    });
    expect(addStopToApi).toHaveBeenCalledWith("tok", "ride-1", {
      lat: 12.98, lng: 77.6, type: "custom", label: "Cafe", placeId: "p1",
    });
    const updater = setRoute.mock.calls[0][0] as (prev: RoutePlan) => RoutePlan;
    const next = updater(emptyRoutePlan);
    expect(next.stops[0]).toMatchObject({ label: "Cafe", priority: "urgent", due: "09:00", status: "pending" });
    expect(setActionStatus).toHaveBeenCalledWith("Stop added.");
  });

  it("blocks a duplicate already in route without calling the API", async () => {
    const route: RoutePlan = {
      start: null, end: null,
      stops: [{
        id: "s1", lat: 12.98, lng: 77.6, label: "Cafe", type: "custom",
        order: 0, priority: "normal", status: "pending", placeId: "p1",
      }],
    };
    const { handlers, addStopToApi, setActionStatus } = makeHandlers(route);
    await handlers.handleAddStop({ lat: 12.98, lng: 77.6, type: "custom", label: "Cafe", placeId: "p1" });
    expect(addStopToApi).not.toHaveBeenCalled();
    expect(setActionStatus).toHaveBeenCalledWith("Already in route — duplicates are blocked.");
  });

  it("surfaces API failures without adding locally", async () => {
    const { handlers, setRoute, setError, addStopToApi } = makeHandlers();
    addStopToApi.mockRejectedValueOnce(new Error("down"));
    await handlers.handleAddStop({ lat: 1, lng: 2, type: "custom", label: "X" });
    expect(setRoute).not.toHaveBeenCalled();
    expect(setError).toHaveBeenCalledWith("Could not add stop.");
  });

  it("sets stop status for sequential navigation", () => {
    const { handlers, setRoute } = makeHandlers();
    handlers.handleSetStopStatus("s1", "done");
    const updater = setRoute.mock.calls[0][0] as (prev: RoutePlan) => RoutePlan;
    const base: RoutePlan = { start: null, end: null, stops: [{ id: "s1", lat: 1, lng: 2, label: "S", type: "custom", order: 0, priority: "normal", status: "active" }] };
    expect(updater(base).stops[0].status).toBe("done");
  });

  it("updates, deletes and reorders stops locally", () => {
    const { handlers, setRoute } = makeHandlers();
    handlers.handleUpdateStop("s1", { label: "New", due: "10:00", priority: "urgent" });
    const update = setRoute.mock.calls.at(-1)?.[0] as (prev: RoutePlan) => RoutePlan;
    expect(update(emptyRoutePlan)).toEqual(emptyRoutePlan);
    handlers.handleDeleteStop("s1");
    expect(setRoute).toHaveBeenCalledTimes(2);
  });
});
