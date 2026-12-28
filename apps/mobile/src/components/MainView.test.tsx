import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { QueuedPoint } from "../interfaces/offline";
import type { NavigationDriver } from "../navigation/navigation";
import { NavigationService } from "../navigation/navigation";
import type { Route } from "../navigation/types";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Pressable: ({
    children,
    disabled,
    onPress,
    accessibilityLabel,
  }: {
    children?: ReactNode;
    disabled?: boolean;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => (
    <button
      aria-label={accessibilityLabel}
      disabled={disabled}
      onClick={() => onPress?.()}
    >
      {children}
    </button>
  ),
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: () => <input />,
  TouchableOpacity: ({
    children,
    onPress,
  }: {
    children?: ReactNode;
    onPress?: () => void;
  }) => <button onClick={() => onPress?.()}>{children}</button>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
    absoluteFillObject: {},
  },
}));

vi.mock("../navigation/mapboxDriver", () => ({
  MapboxNavigationDriver: class {},
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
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
vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));
vi.mock("./RideMap", () => ({
  RideMap: ({
    selectingDestination,
    onSelectDestination,
    onLocate,
  }: {
    selectingDestination: boolean;
    onSelectDestination: (destination: [number, number]) => void;
    onLocate: () => Promise<boolean>;
  }) => (
    <div>
      <button aria-label="Show my location" onClick={() => void onLocate()}>
        Locate
      </button>
      {selectingDestination && (
        <button onClick={() => onSelectDestination([77.6, 13])}>
          Choose destination
        </button>
      )}
    </div>
  ),
}));
vi.mock("./ActionButtons", () => ({
  ActionButtons: () => (
    <div>
      <span>Start tracking</span>
      <span>Pull over</span>
      <span>SOS</span>
      <span>Download offline</span>
    </div>
  ),
}));
vi.mock("./StopListPanel", () => ({
  StopListPanel: () => <div>Route stops panel</div>,
}));

import { MainView } from "./MainView";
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
const routePlan: RoutePlan = { start: null, end: null, stops: [] };
const plannedRoute: Route = {
  id: "route-1",
  geometry: { type: "LineString", coordinates: [[77.5, 12.9], [77.6, 13]] },
  distanceMeters: 2400,
  durationSeconds: 900,
  legs: [],
};

function makeService(
  requestRoute: NavigationDriver["requestRoute"] = vi.fn(async () => plannedRoute),
) {
  const driver: NavigationDriver = {
    requestRoute,
    startNavigation: vi.fn(async () => undefined),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    releaseRoute: vi.fn(),
    setCameraState: vi.fn(),
    subscribeProgress: vi.fn(() => () => undefined),
  };
  return { service: new NavigationService(driver), driver };
}

function renderMainView(requestRoute?: NavigationDriver["requestRoute"]) {
  const { service, driver } = makeService(requestRoute);
  const onLocate = vi.fn(async () => true);
  render(
    <MainView
      accessToken="pk.test"
      position={position}
      route={routePlan}
      tracking={false}
      onLocate={onLocate}
      onToggleTracking={vi.fn()}
      onSos={vi.fn()}
      onPullover={vi.fn()}
      onDownloadOffline={vi.fn()}
      onAddStop={vi.fn()}
      queueCount={0}
      navigationService={service}
    />,
  );
  return { service, driver, onLocate };
}

describe("MainView", () => {
  it("keeps the ride safety and tracking actions available", () => {
    renderMainView();
    expect(screen.getByText("RIDECOM")).toBeTruthy();
    expect(screen.getByText("Start tracking")).toBeTruthy();
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByText("Download offline")).toBeTruthy();
  });

  it("plans a route, starts guidance, exits to preview, and resumes", async () => {
    const { driver } = renderMainView();
    fireEvent.click(screen.getByRole("button", { name: "Plan a route" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("2.4 km")).toBeTruthy();
    expect(driver.requestRoute).toHaveBeenCalledWith(
      [position.lng, position.lat],
      [77.6, 13],
    );

    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(await screen.findByRole("button", { name: "Exit navigation" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Exit navigation" }));
    expect(await screen.findByRole("button", { name: "Resume" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    await waitFor(() => expect(driver.startNavigation).toHaveBeenCalledTimes(2));
  });

  it("clears the route only when End route is pressed", async () => {
    renderMainView();
    fireEvent.click(screen.getByRole("button", { name: "Plan a route" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByRole("button", { name: "End route" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "End route" }));
    expect(await screen.findByRole("button", { name: "Plan a route" })).toBeTruthy();
  });

  it("shows a route failure and allows a retry", async () => {
    const requestRoute = vi.fn(async () => plannedRoute);
    requestRoute.mockRejectedValueOnce(new Error("Mapbox unavailable"));
    requestRoute.mockResolvedValueOnce(plannedRoute);
    renderMainView(requestRoute);
    fireEvent.click(screen.getByRole("button", { name: "Plan a route" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("Mapbox unavailable")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Plan a route" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("2.4 km")).toBeTruthy();
  });

  it("opens the native stops sheet", () => {
    renderMainView();
    fireEvent.click(screen.getByRole("button", { name: "Open route stops" }));
    expect(screen.getByText("Route stops panel")).toBeTruthy();
  });
});
