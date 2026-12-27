import { describe, expect, it, vi } from "vitest";

import { WatchError, fetchWatch } from "./watchClient";

const view = {
  rideId: "ride-1",
  rideStatus: "active",
  member: { id: "u1", name: "Test Rider" },
  position: { lat: 12.97, lng: 77.59, recordedAt: "2026-12-27T00:00:00.000Z" },
  sosActive: false,
};

describe("fetchWatch", () => {
  it("returns the parsed view on 200", async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => view,
    })) as unknown as typeof fetch;

    await expect(fetchWatch("tok", "", fetchFn)).resolves.toEqual(view);
    expect(fetchFn).toHaveBeenCalledWith("/watch/tok");
  });

  it("throws WatchError with linkGone on 410", async () => {
    const fetchFn = vi.fn(async () => ({
      ok: false,
      status: 410,
      json: async () => ({}),
    })) as unknown as typeof fetch;

    const error = await fetchWatch("old", "", fetchFn).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(WatchError);
    expect((error as WatchError).linkGone).toBe(true);
  });
});
