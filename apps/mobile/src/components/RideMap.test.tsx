import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const { setAccessTokenMock } = vi.hoisted(() => ({
  setAccessTokenMock: vi.fn(),
}));

vi.mock("react-native", () => ({
  Pressable: ({
    children,
    onPress,
    accessibilityLabel,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => (
    <button aria-label={accessibilityLabel} onClick={() => onPress?.()}>
      {children}
    </button>
  ),
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
  },
}));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: setAccessTokenMock,
    StyleURL: { Dark: "mapbox://styles/mapbox/dark-v11" },
    MapView: ({
      children,
      onLongPress,
    }: {
      children?: ReactNode;
      onLongPress?: (feature: { geometry: { coordinates: [number, number] } }) => void;
    }) => (
      <div
        data-testid="mapview"
        onContextMenu={(event) => {
          event.preventDefault();
          onLongPress?.({ geometry: { coordinates: [77.6, 13] } });
        }}
      >
        {children}
      </div>
    ),
    Camera: () => null,
    PointAnnotation: ({ children }: { children?: ReactNode }) => <>{children}</>,
  },
}));

vi.mock("@rnmapbox/navigation", () => ({
  NAVIGATION_MAP_VIEW_IMPL: "navigation",
  NavigationViewport: () => null,
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span>{name}</span>,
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

function renderMap(props: Partial<ComponentProps<typeof RideMap>> = {}) {
  const onLocate = vi.fn(async () => true);
  const onSelectDestination = vi.fn();
  render(
    <RideMap
      accessToken="pk.test"
      position={position}
      route={null}
      destination={null}
      navigationActive={false}
      selectingDestination={false}
      focusedCoordinate={null}
      onLocate={onLocate}
      onRecenter={vi.fn()}
      onSelectDestination={onSelectDestination}
      {...props}
    />,
  );
  return { onLocate, onSelectDestination };
}

describe("RideMap", () => {
  it("shows a clear fallback without a token", () => {
    render(
      <RideMap
        accessToken=""
        position={position}
        route={null}
        destination={null}
        navigationActive={false}
        selectingDestination={false}
        focusedCoordinate={null}
        onLocate={vi.fn(async () => false)}
        onRecenter={vi.fn()}
        onSelectDestination={vi.fn()}
      />,
    );
    expect(screen.getByText(/Mapbox token not configured/)).toBeTruthy();
    expect(screen.queryByTestId("mapview")).toBeNull();
  });

  it("sets the token and renders the native map", () => {
    renderMap();
    expect(setAccessTokenMock).toHaveBeenCalledWith("pk.test");
    expect(screen.getByTestId("mapview")).toBeTruthy();
  });

  it("requests a one-shot GPS fix when recenter is pressed without a position", () => {
    const { onLocate } = renderMap({ position: null });
    fireEvent.click(screen.getByRole("button", { name: "Show my location" }));
    expect(onLocate).toHaveBeenCalledOnce();
  });

  it("selects a destination from a long press only while selection is active", () => {
    const { onSelectDestination } = renderMap({ selectingDestination: true });
    fireEvent.contextMenu(screen.getByTestId("mapview"));
    expect(onSelectDestination).toHaveBeenCalledWith([77.6, 13]);
  });
});
