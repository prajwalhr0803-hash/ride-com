import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: ({
    value,
    onChangeText,
    placeholder,
  }: {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
  }) => (
    <input
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChangeText?.(event.target.value)}
    />
  ),
  TouchableOpacity: ({
    children,
    onPress,
  }: {
    children?: ReactNode;
    onPress?: () => void;
  }) => <button onClick={() => void onPress?.()}>{children}</button>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: vi.fn(),
    StyleURL: { Street: "mapbox://styles/mapbox/streets-v12" },
    MapView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));

import { MainView } from "./MainView";
import type { QueuedPoint } from "../interfaces/offline";
import type { RoutePlan } from "../route/route";

const position: QueuedPoint = {
  lat: 12.9716,
  lng: 77.5946,
  speedMs: 10,
  headingDeg: 90,
  accuracyM: 5,
  recordedAt: Date.now(),
  rideId: "ride-1",
  userId: "user-1",
  seq: 1,
  batteryPct: 80,
};

const route: RoutePlan = {
  start: null,
  end: null,
  stops: [],
};

const baseProps = {
  accessToken: "pk.test",
  position,
  route,
  tracking: false,
  onToggleTracking: vi.fn(),
  onSos: vi.fn(),
  onPullover: vi.fn(),
  onDownloadOffline: vi.fn(),
  onAddStop: vi.fn(),
  actionStatus: "",
  packStatus: "",
  queueCount: 0,
};

describe("MainView", () => {
  it("renders the map header and action buttons", () => {
    render(<MainView {...baseProps} />);
    expect(screen.getByText("RideCom")).toBeTruthy();
    expect(screen.getByText("Start tracking")).toBeTruthy();
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByText("Download offline")).toBeTruthy();
  });

  it("shows Stop tracking when tracking is active", () => {
    render(<MainView {...baseProps} tracking={true} />);
    expect(screen.getByText("Stop tracking")).toBeTruthy();
  });
});
