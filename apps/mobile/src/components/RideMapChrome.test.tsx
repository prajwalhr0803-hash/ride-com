import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Pressable: ({
    children,
    accessibilityLabel,
    onPress,
  }: {
    children?: ReactNode;
    accessibilityLabel?: string;
    onPress?: () => void;
  }) => (
    <button aria-label={accessibilityLabel} onClick={() => onPress?.()}>
      {children}
    </button>
  ),
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFillObject: {},
  },
}));
vi.mock("@expo/ui", () => ({
  Host: ({ children }: { children?: ReactNode }) => <>{children}</>,
  BottomSheet: ({
    children,
    isPresented,
  }: {
    children?: ReactNode;
    isPresented: boolean;
  }) => (isPresented ? <div>{children}</div> : null),
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));
vi.mock("./StopListPanel", () => ({
  StopListPanel: () => <div>Route stops panel</div>,
}));

import type { QueuedPoint } from "../interfaces/offline";
import { emptyRoutePlan } from "../route/route";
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
        route={emptyRoutePlan}
        queueCount={0}
        actionStatus="Sending SOS…"
        packStatus=""
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
      />,
    );
    expect(screen.getByText("RIDECOM")).toBeTruthy();
    expect(screen.getByText("Sending SOS…")).toBeTruthy();
    expect(screen.getByText(/GPS · 12\.97160, 77\.59460/)).toBeTruthy();
  });

  it("opens the route stops bottom sheet", () => {
    render(
      <RideMapChrome
        position={position}
        route={emptyRoutePlan}
        queueCount={0}
        actionStatus=""
        packStatus=""
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open route stops" }));
    expect(screen.getByText("Route stops panel")).toBeTruthy();
  });
});
