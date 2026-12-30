import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  searchPlacesMock.mockReset().mockResolvedValue([]);
});
afterEach(cleanup);

const { setAccessTokenMock, searchPlacesMock } = vi.hoisted(() => ({
  setAccessTokenMock: vi.fn(),
  searchPlacesMock: vi.fn(),
}));

vi.mock("react-native", () => ({
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Pressable: ({
    children,
    onPress,
    accessibilityLabel,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => (
    <button
      aria-label={accessibilityLabel}
      onClick={() => onPress?.()}
    >
      {children}
    </button>
  ),
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: ({
    value,
    onChangeText,
    placeholder,
    onFocus,
  }: {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    onFocus?: () => void;
  }) => (
    <input
      placeholder={placeholder}
      value={value}
      onFocus={onFocus}
      onChange={(event) => onChangeText?.(event.target.value)}
    />
  ),
  TouchableOpacity: ({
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
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
  },
}));
vi.mock("../utils/mapboxSearch", () => ({ searchPlaces: searchPlacesMock }));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: setAccessTokenMock,
    StyleURL: { Street: "mapbox://styles/mapbox/streets-v11" },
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
vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span>{name}</span>,
}));
vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

import { RideMap, type RideMapProps } from "./RideMap";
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

function renderMap(props: Partial<RideMapProps> = {}) {
  const onAddStop = vi.fn();
  const onRecenter = props.onRecenter ?? vi.fn();
  const { onSearchResultPress = vi.fn(), ...mapProps } = props;
  render(
    <RideMap
      accessToken="pk.test"
      position={position}
      members={[]}
      route={null}
      destination={null}
      navigationActive={false}
      cameraState="overview"
      focusedCoordinate={null}
      stops={[]}
      onRecenter={onRecenter}
      onAlignNorth={vi.fn()}
      onAddStop={onAddStop}
      onSearchResultPress={onSearchResultPress}
      {...mapProps}
    />,
  );
  return { onAddStop, onSearchResultPress, onRecenter };
}

describe("RideMap", () => {
  it("shows a clear fallback without a token", () => {
    render(
      <RideMap
        accessToken=""
        position={position}
        members={[]}
        route={null}
        destination={null}
        navigationActive={false}
        cameraState="overview"
        focusedCoordinate={null}
          stops={[]}
        onRecenter={vi.fn()}
        onAlignNorth={vi.fn()}
        onAddStop={vi.fn()}
        onSearchResultPress={vi.fn()}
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

  it("adds a dropped pin as a stop in pin-drop mode", () => {
    const { onAddStop } = renderMap({ pinDropMode: true });
    fireEvent.contextMenu(screen.getByTestId("mapview"));
    expect(onAddStop).toHaveBeenCalledWith({ lat: 13, lng: 77.6, label: "Dropped pin" });
  });

  it("shows a GPS recenter button that recenters on the rider", () => {
    const { onRecenter } = renderMap();
    fireEvent.click(screen.getByRole("button", { name: "Recenter on my location" }));
    expect(onRecenter).toHaveBeenCalledOnce();
  });

  it("sets the destination on long-press outside pin-drop mode", () => {
    const { onSearchResultPress, onAddStop } = renderMap();
    fireEvent.contextMenu(screen.getByTestId("mapview"));
    expect(onSearchResultPress).toHaveBeenCalledWith([77.6, 13]);
    expect(onAddStop).not.toHaveBeenCalled();
  });
});
