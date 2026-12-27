import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { WatchView } from "./interfaces/watch";

const { fetchWatchMock } = vi.hoisted(() => ({ fetchWatchMock: vi.fn() }));

vi.mock("./api/watchClient", () => ({
  fetchWatch: fetchWatchMock,
  WatchError: class WatchError extends Error {
    constructor(
      readonly status: number,
      readonly linkGone: boolean,
    ) {
      super("watch error");
    }
  },
}));

vi.mock("mapbox-gl", () => ({
  default: {
    accessToken: "",
    Map: vi.fn(function () {
      return { flyTo: vi.fn(), remove: vi.fn() };
    }),
    Marker: vi.fn(function () {
      const marker = {
        setLngLat: vi.fn(() => marker),
        addTo: vi.fn(() => marker),
      };
      return marker;
    }),
  },
}));

import { App } from "./App";

function makeView(overrides: Partial<WatchView> = {}): WatchView {
  return {
    rideId: "ride-1",
    rideStatus: "active",
    member: { id: "u1", name: "Test Rider" },
    position: {
      lat: 12.9716,
      lng: 77.5946,
      recordedAt: new Date().toISOString(),
    },
    sosActive: false,
    ...overrides,
  };
}

beforeEach(() => {
  fetchWatchMock.mockReset();
  window.history.pushState({}, "", "/watch/test-token");
});

describe("App", () => {
  it("shows member name and fresh position text", async () => {
    fetchWatchMock.mockResolvedValue(makeView());
    render(<App />);
    expect(await screen.findByText(/Test Rider/)).toBeTruthy();
    expect(screen.getByText(/Updated/)).toBeTruthy();
  });

  it("shows SOS banner when sosActive", async () => {
    fetchWatchMock.mockResolvedValue(makeView({ sosActive: true }));
    render(<App />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("SOS active");
  });

  it("marks old positions as last seen, not live", async () => {
    fetchWatchMock.mockResolvedValue(
      makeView({
        position: {
          lat: 1,
          lng: 2,
          recordedAt: new Date(Date.now() - 10 * 60_000).toISOString(),
        },
      }),
    );
    render(<App />);
    expect(await screen.findByText(/Last seen/)).toBeTruthy();
  });
});
