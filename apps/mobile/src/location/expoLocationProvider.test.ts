import { beforeEach, describe, expect, it, vi } from "vitest";

const { requestMock, watchMock, currentPositionMock, removeMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  watchMock: vi.fn(),
  currentPositionMock: vi.fn(),
  removeMock: vi.fn(),
}));

vi.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: requestMock,
  getCurrentPositionAsync: currentPositionMock,
  watchPositionAsync: watchMock,
}));

import { expoLocationProvider } from "./expoLocationProvider";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("expoLocationProvider", () => {
  it("maps permission status through", async () => {
    requestMock.mockResolvedValue({ status: "granted" });

    const result = await expoLocationProvider.requestForegroundPermissionsAsync();

    expect(result).toEqual({ status: "granted" });
    expect(requestMock).toHaveBeenCalledTimes(1);
  });

  it("wraps watchPositionAsync subscription in the tracker shape", async () => {
    watchMock.mockResolvedValue({ remove: removeMock });
    const callback = vi.fn();

    const result = await expoLocationProvider.watchPositionAsync(
      { timeInterval: 5000 },
      callback,
    );

    expect(watchMock).toHaveBeenCalledWith(
      { timeInterval: 5000 },
      expect.any(Function),
    );
    result.subscription.remove();
    expect(removeMock).toHaveBeenCalledTimes(1);
  });

  it("returns a one-shot GPS fix after permission is granted", async () => {
    requestMock.mockResolvedValue({ status: "granted" });
    currentPositionMock.mockResolvedValue({
      coords: {
        latitude: 12.9716,
        longitude: 77.5946,
        speed: 8,
        heading: 90,
        accuracy: null,
      },
      timestamp: 1200,
    });

    await expect(expoLocationProvider.getCurrentPositionAsync()).resolves.toEqual({
      coords: {
        latitude: 12.9716,
        longitude: 77.5946,
        speed: 8,
        heading: 90,
        accuracy: 0,
      },
      timestamp: 1200,
    });
    expect(currentPositionMock).toHaveBeenCalledWith({ accuracy: 3 });
  });

  it("rejects a one-shot fix when location permission is denied", async () => {
    requestMock.mockResolvedValue({ status: "denied" });

    await expect(expoLocationProvider.getCurrentPositionAsync()).rejects.toThrow(
      "Location permission is required",
    );
    expect(currentPositionMock).not.toHaveBeenCalled();
  });
});
