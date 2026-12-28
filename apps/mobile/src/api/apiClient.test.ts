import { describe, expect, it, vi } from "vitest";

import { ApiClient } from "./apiClient";

function mockFetch(payload: unknown, ok = true, status = 200) {
  return vi.fn(async () => ({
    ok,
    status,
    json: async () => payload,
  })) as unknown as typeof fetch;
}

describe("ApiClient", () => {
  it("loginGoogle posts the id token without auth header", async () => {
    const fetchFn = mockFetch({ accessToken: "t", user: { id: "u1", name: "A" } });
    const client = new ApiClient("http://api.test", fetchFn);

    const session = await client.loginGoogle("id-token");

    expect(session.accessToken).toBe("t");
    const [url, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("http://api.test/auth/google");
    expect(JSON.parse(init.body)).toEqual({ idToken: "id-token" });
    expect(init.headers.Authorization).toBeUndefined();
  });

  it("createRide sends bearer token and join code", async () => {
    const fetchFn = mockFetch({ id: "ride-1" });
    const client = new ApiClient("http://api.test", fetchFn);

    const ride = await client.createRide("tok", "ABC123");

    expect(ride.id).toBe("ride-1");
    const [, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer tok");
    expect(JSON.parse(init.body)).toEqual({ joinCode: "ABC123" });
  });

  it("syncPoints strips ride/user ids from queued points", async () => {
    const fetchFn = mockFetch({ stored: 1, skipped: 0 });
    const client = new ApiClient("http://api.test", fetchFn);

    await client.syncPoints("tok", "ride-1", [
      {
        rideId: "ride-1",
        userId: "u1",
        recordedAt: 1000,
        seq: 0,
        lat: 1,
        lng: 2,
        speedMs: 3,
        headingDeg: 4,
        accuracyM: 5,
        batteryPct: 90,
      },
    ]);

    const [url, init] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("http://api.test/rides/ride-1/sync");
    expect(JSON.parse(init.body).points[0]).toEqual({
      recordedAt: 1000,
      seq: 0,
      lat: 1,
      lng: 2,
      speedMs: 3,
      headingDeg: 4,
      accuracyM: 5,
      batteryPct: 90,
    });
  });

  it("triggerPullover posts rider position to the ride", async () => {
    const fetchFn = mockFetch({ eventId: "e1" });
    const client = new ApiClient("http://api.test", fetchFn);

    const out = await client.triggerPullover("tok", "ride-1", { lat: 1, lng: 2 });

    expect(out.eventId).toBe("e1");
    const [url] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("http://api.test/rides/ride-1/pullover");
  });

  it("triggerSos posts rider position to the sos endpoint", async () => {
    const fetchFn = mockFetch({ eventId: "e9" });
    const client = new ApiClient("http://api.test", fetchFn);

    const out = await client.triggerSos("tok", "ride-1", { lat: 1, lng: 2 });

    expect(out.eventId).toBe("e9");
    const [url] = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("http://api.test/rides/ride-1/sos");
  });

  it("throws on a non-ok response", async () => {
    const fetchFn = mockFetch({}, false, 401);
    const client = new ApiClient("http://api.test", fetchFn);

    await expect(client.loginGoogle("bad")).rejects.toThrow("401");
  });
});
