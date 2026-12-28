import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

function getStyleValue(style: unknown, property: string): unknown {
  const candidates = Array.isArray(style) ? style : [style];
  const match = candidates.find((candidate): candidate is Record<string, unknown> =>
    typeof candidate === "object" && candidate !== null && property in candidate
  );
  return match?.[property];
}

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
    <button
      aria-label={accessibilityLabel}
      onClick={() => onPress?.()}
    >
      {children}
    </button>
  ),
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children, style }: { children?: ReactNode; style?: unknown }) => (
    <div
      data-top={String(getStyleValue(style, "top"))}
      data-gap={String(getStyleValue(style, "gap"))}
      data-direction={String(getStyleValue(style, "flexDirection"))}
    >
      {children}
    </div>
  ),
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
        routePlan={emptyRoutePlan}
        queueCount={0}
        actionStatus="Sending SOS…"
        packStatus=""
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
        onToggleStopMode={vi.fn()}
        stopMode={false}
      />,
    );
    expect(screen.getByText("Sending SOS…")).toBeTruthy();
    expect(screen.getByText(/GPS · 12\.97160, 77\.59460/)).toBeTruthy();
  });

  it("opens the route stops bottom sheet", () => {
    render(
      <RideMapChrome
        position={position}
        routePlan={emptyRoutePlan}
        queueCount={0}
        actionStatus=""
        packStatus=""
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
        onToggleStopMode={vi.fn()}
        stopMode={false}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open route stops list" }));
    expect(screen.getByText("Route stops panel")).toBeTruthy();
  });

  it("toggles map stop selection mode", () => {
    const onToggleStopMode = vi.fn();
    render(
      <RideMapChrome
        position={position}
        routePlan={emptyRoutePlan}
        queueCount={0}
        actionStatus=""
        packStatus=""
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
        onToggleStopMode={onToggleStopMode}
        stopMode={false}
      />,
    );
    const addStop = screen.getByRole("button", { name: "Add stop" });
    const stops = screen.getByRole("button", { name: "Open route stops list" });
    expect(addStop.parentElement).toBe(stops.parentElement);
    expect(Number(addStop.parentElement?.getAttribute("data-gap"))).toBeGreaterThan(0);
    fireEvent.click(addStop);
    expect(onToggleStopMode).toHaveBeenCalledOnce();
  });

  it("places stop controls below active guidance", () => {
    render(
      <RideMapChrome
        position={position}
        routePlan={emptyRoutePlan}
        queueCount={0}
        actionStatus=""
        packStatus=""
        navigationActive
        navigationControlsTop={260}
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
        onToggleStopMode={vi.fn()}
        stopMode={false}
      />,
    );
    const controls = screen.getByRole("button", { name: "Add stop" }).parentElement;
    expect(controls?.getAttribute("data-top")).toBe("260");
    expect(controls?.getAttribute("data-direction")).toBe("row");
  });
});
