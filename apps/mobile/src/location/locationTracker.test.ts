import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import type { QueuedPoint } from "../interfaces/offline";
import type { LocationFix, LocationProvider } from "./locationTracker";
import { LocationTracker } from "./locationTracker";
import { QueueStore } from "../utils/offlineStore";

const granted: { status: string } = { status: "granted" };
const denied: { status: string } = { status: "denied" };

function makeStore() {
  const enqueued: QueuedPoint[] = [];
  const enqueueMock: Mock<(p: QueuedPoint) => void> = vi.fn((p) => {
    enqueued.push(p);
  });
  const countMock: Mock<() => number> = vi.fn(() => enqueued.length);
  const store: QueueStore = {
    enqueue: enqueueMock,
    count: countMock,
  } as unknown as QueueStore;
  return { store, enqueueMock, countMock, enqueued };
}

function makeProvider() {
  const requestMock: Mock<() => Promise<{ status: string }>> = vi.fn(() =>
    Promise.resolve(granted),
  );
  const watchMock: Mock<
    (_opts: unknown, cb: (fix: LocationFix) => void) => Promise<{ subscription: { remove(): void } }>
  > = vi.fn(() => Promise.resolve({ subscription: { remove: vi.fn() } }));
  const provider: LocationProvider = {
    requestForegroundPermissionsAsync: requestMock,
    watchPositionAsync: watchMock,
  };
  return { requestMock, watchMock, provider };
}

function fix(ts: number, lat = 12.9716, lng = 77.5946): LocationFix {
  return {
    coords: { latitude: lat, longitude: lng, speed: 10, heading: 90, accuracy: 5 },
    timestamp: ts,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("LocationTracker", () => {
  it("requests permission and starts watching when granted", async () => {
    const { store, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");

    const result = await tracker.start();

    expect(result.status).toBe("granted");
    expect(provider.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(provider.watchPositionAsync).toHaveBeenCalledTimes(1);
    expect(tracker.isRunning()).toBe(true);
  });

  it("does not start watching when permission is denied", async () => {
    const { store, requestMock, provider } = makeProviderAndStore();
    requestMock.mockResolvedValue(denied);
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");

    const result = await tracker.start();

    expect(result.status).toBe("denied");
    expect(provider.watchPositionAsync).not.toHaveBeenCalled();
    expect(tracker.isRunning()).toBe(false);
  });

  it("allows a retry after the provider fails to start watching", async () => {
    const { store, watchMock, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");
    watchMock.mockRejectedValueOnce(new Error("GPS unavailable"));

    await expect(tracker.start()).rejects.toThrow("GPS unavailable");
    expect(tracker.isRunning()).toBe(false);
    await expect(tracker.start()).resolves.toEqual({ status: "granted" });
    expect(tracker.isRunning()).toBe(true);
  });

  it("enqueues each fix as a QueuedPoint", async () => {
    const { store, enqueued, watchMock, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");
    await tracker.start();

    const watchCb = watchMock.mock.calls[0][1];
    watchCb(fix(1000));
    watchCb(fix(2000, 13.0, 77.6));

    expect(store.enqueue).toHaveBeenCalledTimes(2);
    const first = enqueued[0];
    expect(first.rideId).toBe("ride-1");
    expect(first.userId).toBe("user-1");
    expect(first.seq).toBe(0);
    expect(first.recordedAt).toBe(1000);
    expect(first.lat).toBe(12.9716);
    expect(first.lng).toBe(77.5946);
    expect(first.speedMs).toBe(10);
    expect(first.headingDeg).toBe(90);
    expect(first.accuracyM).toBe(5);
    expect(first.batteryPct).toBe(-1);
    const second = enqueued[1];
    expect(second.seq).toBe(1);
    expect(second.lat).toBe(13.0);
  });

  it("stop removes the subscription and marks not running", async () => {
    const { store, watchMock, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");
    await tracker.start();
    const subscription = await watchMock.mock.results[0].value;
    const remove = subscription.subscription.remove;

    tracker.stop();

    expect(remove).toHaveBeenCalledTimes(1);
    expect(tracker.isRunning()).toBe(false);
  });

  it("stop is safe when never started", () => {
    const { store, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");

    expect(() => tracker.stop()).not.toThrow();
    expect(tracker.isRunning()).toBe(false);
  });

  it("start is idempotent while running", async () => {
    const { store, watchMock, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");
    await tracker.start();
    await tracker.start();

    expect(watchMock).toHaveBeenCalledTimes(1);
    expect(tracker.isRunning()).toBe(true);
  });

  it("calls onFix with each queued point", async () => {
    const { store, watchMock, provider } = makeProviderAndStore();
    const onFix = vi.fn();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1", {
      onFix,
    });
    await tracker.start();

    watchMock.mock.calls[0][1](fix(5000));

    expect(onFix).toHaveBeenCalledTimes(1);
    expect(onFix.mock.calls[0][0]).toMatchObject({
      rideId: "ride-1",
      recordedAt: 5000,
      seq: 0,
    });
  });

  it("queuedCount delegates to the store", async () => {
    const { store, countMock, provider } = makeProviderAndStore();
    const tracker = new LocationTracker(store, provider, "ride-1", "user-1");
    countMock.mockReturnValue(3);

    expect(tracker.queuedCount()).toBe(3);
    expect(store.count).toHaveBeenCalledTimes(1);
  });
});

function makeProviderAndStore() {
  const storeBundle = makeStore();
  const providerBundle = makeProvider();
  return {
    store: storeBundle.store,
    enqueued: storeBundle.enqueued,
    countMock: storeBundle.countMock,
    requestMock: providerBundle.requestMock,
    watchMock: providerBundle.watchMock,
    provider: providerBundle.provider,
  };
}
