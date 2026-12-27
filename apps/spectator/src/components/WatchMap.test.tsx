import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { MapMock, MarkerMock } = vi.hoisted(() => {
  const marker = {
    setLngLat: vi.fn(() => marker),
    addTo: vi.fn(() => marker),
  };
  // Regular functions: the component calls them with `new`.
  const MarkerMock = vi.fn(function () {
    return marker;
  });
  const MapMock = vi.fn(function () {
    return { flyTo: vi.fn(), remove: vi.fn() };
  });
  return { MapMock, MarkerMock };
});

vi.mock("mapbox-gl", () => ({
  default: { Map: MapMock, Marker: MarkerMock, accessToken: "" },
}));

import { WatchMap } from "./WatchMap";

describe("WatchMap", () => {
  it("shows a text fallback without a Mapbox token", () => {
    render(
      <WatchMap
        position={{ lat: 12.9716, lng: 77.5946, recordedAt: "2026-12-27T00:00:00.000Z" }}
        accessToken=""
      />,
    );
    expect(screen.getByText(/Mapbox token not configured/)).toBeTruthy();
    expect(MapMock).not.toHaveBeenCalled();
  });

  it("creates a Mapbox map when a token is present", () => {
    render(<WatchMap position={null} accessToken="pk.test" />);
    expect(MapMock).toHaveBeenCalledTimes(1);
  });
});
