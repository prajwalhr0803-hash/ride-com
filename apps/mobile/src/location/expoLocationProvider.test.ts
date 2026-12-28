import { beforeEach, describe, expect, it, vi } from "vitest";

const { requestMock, watchMock, removeMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  watchMock: vi.fn(),
  removeMock: vi.fn(),
}));

vi.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: requestMock,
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
});
