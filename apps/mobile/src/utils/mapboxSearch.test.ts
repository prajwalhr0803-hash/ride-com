import { afterEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

import { searchPlaces } from "./mapboxSearch";

afterEach(() => {
  fetchMock.mockReset();
});

describe("mapboxSearch", () => {
  it("returns geocoding results for a query", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        features: [
          {
            place_name: "Brigade Road, Bengaluru",
            center: [77.6, 12.9],
          },
        ],
      }),
    });

    const results = await searchPlaces("pk.test", "Brigade Road");
    expect(results).toEqual([
      { label: "Brigade Road, Bengaluru", coordinate: [77.6, 12.9], placeId: undefined, placeTypes: [] },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.mapbox.com/geocoding/v5/mapbox.places/Brigade%20Road.json?access_token=pk.test&limit=5",
    );
  });

  it("searches for Mangalore and returns its coordinates", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        features: [
          {
            place_name: "Mangalore, Karnataka, India",
            center: [74.8560, 12.9141],
          },
        ],
      }),
    });

    const results = await searchPlaces("pk.test", "Mangalore");
    expect(results).toEqual([
      { label: "Mangalore, Karnataka, India", coordinate: [74.8560, 12.9141], placeId: undefined, placeTypes: [] },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.mapbox.com/geocoding/v5/mapbox.places/Mangalore.json?access_token=pk.test&limit=5",
    );
  });

  it("returns empty array for empty query", async () => {
    const results = await searchPlaces("pk.test", "");
    expect(results).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("skips malformed geocoding features instead of returning invalid coordinates", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        features: [
          { place_name: "Valid place", center: [77.6, 12.9] },
          { place_name: "Missing coordinates" },
          { place_name: "Invalid coordinates", center: ["77.6", 12.9] },
        ],
      }),
    });

    await expect(searchPlaces("pk.test", "place")).resolves.toEqual([
      { label: "Valid place", coordinate: [77.6, 12.9], placeId: undefined, placeTypes: [] },
    ]);
  });

  it("keeps feature id and place types for stop search tabs", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        features: [{ id: "poi.123", place_type: ["poi"], place_name: "Cafe, Road", center: [77.6, 12.9] }],
      }),
    });
    await expect(searchPlaces("pk.test", "Cafe")).resolves.toEqual([
      { label: "Cafe, Road", coordinate: [77.6, 12.9], placeId: "poi.123", placeTypes: ["poi"] },
    ]);
  });

  it("surfaces non-successful Mapbox responses", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    await expect(searchPlaces("pk.test", "place")).rejects.toThrow("Search failed");
  });
});
