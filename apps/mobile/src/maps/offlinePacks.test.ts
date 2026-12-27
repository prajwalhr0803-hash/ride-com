import { beforeEach, describe, expect, it, vi } from "vitest";

const { createPackMock, setAccessTokenMock } = vi.hoisted(() => ({
  createPackMock: vi.fn(async () => undefined),
  setAccessTokenMock: vi.fn(),
}));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: setAccessTokenMock,
    StyleURL: { Street: "mapbox://styles/mapbox/streets-v12" },
    offlineManager: { createPack: createPackMock },
  },
}));

import { downloadCorridorPack } from "./offlinePacks";

const bounds = { ne: [77.7, 13.0] as [number, number], sw: [77.5, 12.9] as [number, number] };

beforeEach(() => {
  createPackMock.mockClear();
  setAccessTokenMock.mockClear();
});

describe("downloadCorridorPack", () => {
  it("creates a pack with NE/SW bounds and street style", async () => {
    const percentages: number[] = [];
    await downloadCorridorPack("ride-corridor", bounds, "pk.test", (p) =>
      percentages.push(p),
    );
    expect(setAccessTokenMock).toHaveBeenCalledWith("pk.test");
    expect(createPackMock).toHaveBeenCalledTimes(1);
    const options = (
      createPackMock.mock.calls[0] as unknown as [
        {
          name: string;
          styleURL: string;
          bounds: unknown;
          minZoom: number;
          maxZoom: number;
        },
      ]
    )[0];
    expect(options.name).toBe("ride-corridor");
    expect(options.styleURL).toContain("streets");
    expect(options.bounds).toEqual([bounds.ne, bounds.sw]);
    expect(options.minZoom).toBeLessThan(options.maxZoom);
  });

  it("rejects without a token and never calls the native manager", async () => {
    await expect(
      downloadCorridorPack("ride-corridor", bounds, ""),
    ).rejects.toThrow("Mapbox token not configured");
    expect(createPackMock).not.toHaveBeenCalled();
  });
});
