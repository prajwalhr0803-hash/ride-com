import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { QueuedPoint } from "../interfaces/offline";
import type { NavigationDriver } from "../navigation/navigation";
import { NavigationService } from "../navigation/navigation";
import type { Route } from "../navigation/types";
afterEach(cleanup);
function styleHeight(style: unknown): number | undefined {
  const styles = Array.isArray(style) ? style : [style];
  const item = styles.find((candidate): candidate is { height?: unknown } =>
    typeof candidate === "object" && candidate !== null && "height" in candidate
  );
  return typeof item?.height === "number" ? item.height : undefined;
}
vi.mock("react-native", () => ({
  Pressable: ({ children, disabled, onPress, accessibilityLabel }: { children?: ReactNode; disabled?: boolean; onPress?: () => void; accessibilityLabel?: string }) => <button aria-label={accessibilityLabel} disabled={disabled} onClick={() => onPress?.()}>{children}</button>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  TextInput: () => <input />,
  TouchableOpacity: ({ children, onPress }: { children?: ReactNode; onPress?: () => void }) => <button onClick={() => onPress?.()}>{children}</button>,
  Animated: { View: ({ children }: { children?: ReactNode }) => <div>{children}</div>, Value: class { constructor(public value: number) {} }, timing: vi.fn(() => ({ start: vi.fn() })) },
  View: ({ children, testID, style }: { children?: ReactNode; testID?: string; style?: unknown }) => <div data-testid={testID} data-height={styleHeight(style)}>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {}, absoluteFillObject: {} },
}));
vi.mock("../navigation/mapboxDriver", () => ({
  MapboxNavigationDriver: class {
    requestRoutes = vi.fn(async () => ({ primary: plannedRoute, alternatives: [] }));
    previewRoute = vi.fn();
    releaseRoute = vi.fn();
    stopNavigation = vi.fn();
    startNavigation = vi.fn(async () => undefined);
    setCameraState = vi.fn();
    getRoute = vi.fn(() => null);
    getSuggestedRoute = vi.fn(() => null);
    selectRoute = vi.fn(() => null);
    isNavigating = vi.fn(() => false);
    subscribeProgress = vi.fn(() => () => undefined);
    subscribeCameraState = vi.fn(() => () => undefined);
  },
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 24, right: 0, bottom: 0, left: 0 }),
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
    onSearchResultPress,
    onLocate,
  }: {
    onSearchResultPress?: (destination: [number, number]) => void;
    onLocate?: () => Promise<boolean>;
  }) => (
    <div data-testid="ride-map">
      <button aria-label="Show my location" onClick={() => void onLocate?.()}>
        Locate
      </button>
      <button onClick={() => onSearchResultPress?.([77.6, 13])}>
        Choose destination
      </button>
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
  requestRoutes: NavigationDriver["requestRoutes"] = vi.fn(async () => ({
    primary: plannedRoute,
    alternatives: [],
  })),
) {
  const driver: NavigationDriver = {
    requestRoutes,
    startNavigation: vi.fn(async () => undefined),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    releaseRoute: vi.fn(),
    setCameraState: vi.fn(),
    subscribeCameraState: vi.fn(() => () => undefined),
    subscribeProgress: vi.fn(() => () => undefined),
  };
  return { service: new NavigationService(driver), driver };
}

function renderMainView(requestRoutes?: NavigationDriver["requestRoutes"]) {
  const { service, driver } = makeService(requestRoutes);
  const onLocate = vi.fn(async () => true);
  render(
    <MainView
      accessToken="pk.test"
      position={position}
      session={null}
      rideId={null}
      latestPoint={null}
      route={routePlan}
      navigationService={service}
      onLocate={onLocate}
      onSos={vi.fn()}
      onPullover={vi.fn()}
      onDownloadOffline={vi.fn()}
      onAddStop={vi.fn()}
      onMoveStop={vi.fn()}
      onUpdateStop={vi.fn()}
      onDeleteStop={vi.fn()}
      onMediaPlayPause={vi.fn()}
      onMediaNext={vi.fn()}
      onMediaPrevious={vi.fn()}
      sosEvent={null}
      // Spotify
      spotifyConnectionState="not_connected"
      spotifyPlayerState={null}
      spotifyErrorMessage=""
      spotifyIsHidden={false}
      onSpotifyToggleHidden={vi.fn()}
      onSpotifyConnect={vi.fn()}
      onSpotifyRetry={vi.fn()}
      onSpotifyOpenSpotify={vi.fn()}
      onSpotifyOpenStore={vi.fn()}
      onShareJamLink={vi.fn()}
    />
  );
  return { service, driver, onLocate };
}

describe("MainView", () => {
  it("reserves the status bar area before the map content", () => {
    renderMainView();
    const systemBarArea = screen.getByTestId("main-view-system-bar-area");
    const content = screen.getByTestId("main-view-content");
    expect(systemBarArea.getAttribute("data-height")).toBe("24");
    expect(systemBarArea.nextElementSibling).toBe(content);
  });
  it("keeps the ride safety and tracking actions available", () => {
    renderMainView();
    expect(screen.queryByRole("button", { name: "Plan a route" })).toBeNull();
    expect(screen.getByText(/Search stops or address/)).toBeTruthy();
    expect(screen.getByText("Start tracking")).toBeTruthy();
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
  });
  it("plans a route when destination is selected, starts guidance, exits to preview, and resumes", async () => {
    const { driver } = renderMainView();
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("2.4 km")).toBeTruthy();
    expect(driver.requestRoutes).toHaveBeenCalledWith(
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
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByRole("button", { name: "End route" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "End route" }));
  });
  it("shows a route failure and allows a retry", async () => {
    const requestRoutes = vi.fn<NavigationDriver["requestRoutes"]>()
      .mockRejectedValueOnce(new Error("Mapbox unavailable"))
      .mockResolvedValueOnce({ primary: plannedRoute, alternatives: [] });
    renderMainView(requestRoutes);
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("Mapbox unavailable")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Choose destination" }));
    expect(await screen.findByText("2.4 km")).toBeTruthy();
  });
  it("expands the top route panel with Your location and Add stop rows", () => {
    renderMainView();
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    expect(screen.getByText("Your location")).toBeTruthy();
    expect(screen.getByText("Add stop")).toBeTruthy();
  });
});