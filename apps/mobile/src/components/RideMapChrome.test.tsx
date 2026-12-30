import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFillObject: {},
  },
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import type { QueuedPoint } from "../interfaces/offline";
import { RideMapChrome } from "./RideMapChrome";

const position: QueuedPoint = {
  lat: 12.9716,
  lng: 77.5946,
  speedMs: 0,
  headingDeg: 0,
  accuracyM: 5,
  recordedAt: 0,
  rideId: "ride-1",
  userId: "user-1",
  seq: 1,
  batteryPct: 90,
};

describe("RideMapChrome", () => {
  it("shows GPS and async action feedback", () => {
    render(
      <RideMapChrome
        position={position}
        queueCount={0}
        actionStatus="Sending SOS…"
        packStatus=""
      />,
    );
    expect(screen.getByText("Sending SOS…")).toBeTruthy();
    expect(screen.getByText(/12\.97160, 77\.59460/)).toBeTruthy();
    expect(screen.getByText("Gps")).toBeTruthy();
    expect(screen.getByText("Offline queue clear")).toBeTruthy();
  });

  it("has no drawer/stop buttons — route search lives in the top panel", () => {
    render(
      <RideMapChrome position={null} queueCount={3} actionStatus="" packStatus="" />,
    );
    expect(screen.queryByRole("button", { name: "Open route stops list" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add a stop" })).toBeNull();
    expect(screen.getByText("3 position(s) waiting to sync")).toBeTruthy();
  });
});
