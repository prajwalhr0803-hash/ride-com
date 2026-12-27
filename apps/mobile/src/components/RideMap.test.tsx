import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const { setAccessTokenMock } = vi.hoisted(() => ({
  setAccessTokenMock: vi.fn(),
}));

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: setAccessTokenMock,
    MapView: ({ children }: { children?: ReactNode }) => (
      <div data-testid="mapview">{children}</div>
    ),
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));

import { RideMap } from "./RideMap";
import type { QueuedPoint } from "../interfaces/offline";

const position: QueuedPoint = {
  rideId: "ride-1",
  userId: "user-1",
  recordedAt: 0,
  seq: 1,
  lat: 12.9716,
  lng: 77.5946,
  speedMs: 0,
  headingDeg: 0,
  accuracyM: 5,
  batteryPct: 90,
};

describe("RideMap", () => {
  it("shows a text fallback without a token", () => {
    render(<RideMap accessToken="" position={position} />);
    expect(screen.getByText(/Mapbox token not configured/)).toBeTruthy();
    expect(screen.queryByTestId("mapview")).toBeNull();
  });

  it("sets the token and renders the native map with one", () => {
    render(<RideMap accessToken="pk.test" position={position} />);
    expect(setAccessTokenMock).toHaveBeenCalledWith("pk.test");
    expect(screen.getByTestId("mapview")).toBeTruthy();
  });
});
