import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { colors } from "../design/styles";
import type { Route } from "../navigation/types";

const { setCameraMock } = vi.hoisted(() => ({ setCameraMock: vi.fn() }));

vi.mock("react-native", () => ({
  View: ({
    children,
    testID,
    style,
  }: {
    children?: ReactNode;
    testID?: string;
    style?: unknown;
  }) => (
    <div
      data-testid={testID}
      data-top={String(
        Array.isArray(style)
          ? style.find((item) => typeof item === "object" && item !== null && "top" in item)?.top
          : typeof style === "object" && style !== null && "top" in style
            ? style.top
            : undefined,
      )}
    >
      {children}
    </div>
  ),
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
  TextInput: () => null,
  TouchableOpacity: () => null,
  ScrollView: () => null,
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
}));
vi.mock("@rnmapbox/maps", async () => {
  const { Component } = await import("react");
  return {
    default: {
      setAccessToken: vi.fn(),
      StyleURL: { Street: "mapbox://styles/mapbox/streets-v11" },
      MapView: ({
        children,
        mapViewImpl,
        styleURL,
      }: {
        children?: ReactNode;
        mapViewImpl?: string;
        styleURL?: string;
      }) => (
        <div
          data-testid="mapview"
          data-map-view-impl={mapViewImpl}
          data-map-style={styleURL}
        >
          {children}
        </div>
      ),
      Camera: class extends Component {
        setCamera = setCameraMock;
        render() {
          return null;
        }
      },
      PointAnnotation: () => null,
    },
  };
});
vi.mock("@rnmapbox/navigation", () => ({
  NAVIGATION_MAP_VIEW_IMPL: "navigation",
  NavigationViewport: ({
    routeLineStyle,
    padding,
  }: {
    routeLineStyle: { color: string };
    padding: { top: number };
  }) => (
    <span
      data-testid="navigation-viewport"
      data-route-color={routeLineStyle.color}
      data-top-padding={padding.top}
    />
  ),
}));
vi.mock("../utils/usePlaceSearch", () => ({
  usePlaceSearch: () => ({
    results: [],
    loading: false,
    complete: false,
    error: "",
    retry: vi.fn(),
  }),
}));
vi.mock("./Icon", () => ({ Icon: () => null }));

import { RideMap } from "./RideMap";

afterEach(() => {
  cleanup();
  setCameraMock.mockReset();
});

const route: Route = {
  id: "route-1",
  geometry: {
    type: "LineString",
    coordinates: [
      [77.5, 12.9],
      [77.6, 13],
    ],
  },
  distanceMeters: 2400,
  durationSeconds: 900,
  legs: [],
};

function mapWithRoute(
  routeValue: Route | null,
  overrides: Partial<ComponentProps<typeof RideMap>> = {},
) {
  return (
    <RideMap
      accessToken="pk.test"
      position={null}
      members={[]}
      route={routeValue}
      destination={null}
      navigationActive={false}
      cameraState="overview"
      navigationControlsTop={0}
      focusedCoordinate={null}
      stopMode={false}
      onLocate={vi.fn(async () => false)}
      onRecenter={vi.fn()}
      onAlignNorth={vi.fn()}
      onAddStop={vi.fn()}
      onSearchResultPress={vi.fn()}
      {...overrides}
    />
  );
}

it("keeps the highlighted navigation viewport mounted while clearing a route", () => {
  const view = render(mapWithRoute(route));
  const map = screen.getByTestId("mapview");
  const viewport = screen.getByTestId("navigation-viewport");
  expect(map.getAttribute("data-map-view-impl")).toBe("navigation");
  expect(map.getAttribute("data-map-style")).toBe("mapbox://styles/mapbox/streets-v11");
  expect(viewport.parentElement).toBe(map);
  expect(viewport.getAttribute("data-route-color")).toBe(colors.primary);

  view.rerender(mapWithRoute(null));
  expect(screen.getByTestId("mapview")).toBe(map);
  expect(screen.getByTestId("navigation-viewport").parentElement).toBe(map);
});

it("offers north-up and follow-direction controls during guidance", () => {
  const onAlignNorth = vi.fn();
  const onRecenter = vi.fn();
  const controls = { navigationActive: true, onAlignNorth, onRecenter };
  const view = render(
    mapWithRoute(route, {
      ...controls,
      cameraState: "following",
      navigationControlsTop: 220,
    }),
  );
  expect(screen.getByTestId("navigation-viewport").getAttribute("data-top-padding")).toBe("220");
  expect(screen.getByTestId("navigation-camera-controls").getAttribute("data-top")).toBe("272");
  fireEvent.click(screen.getByRole("button", { name: "Align map north" }));
  expect(onAlignNorth).toHaveBeenCalledOnce();
  expect(setCameraMock).toHaveBeenCalledWith({
    centerCoordinate: [77.5946, 12.9716],
    heading: 0,
    pitch: 0,
    animationDuration: 450,
  });
  expect(screen.queryByRole("button", { name: "Follow my direction" })).toBeNull();

  view.rerender(mapWithRoute(route, { ...controls, cameraState: "idle" }));
  fireEvent.click(screen.getByRole("button", { name: "Follow my direction" }));
  expect(onRecenter).toHaveBeenCalledOnce();
});
