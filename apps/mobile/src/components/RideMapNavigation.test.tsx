import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { colors } from "../design/styles";
import type { Route } from "../navigation/types";

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Pressable: () => null,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: () => null,
  TouchableOpacity: () => null,
  ScrollView: () => null,
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
}));
vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: vi.fn(),
    StyleURL: { Dark: "mapbox://styles/mapbox/dark-v11" },
    MapView: ({
      children,
      mapViewImpl,
    }: {
      children?: ReactNode;
      mapViewImpl?: string;
    }) => (
      <div data-testid="mapview" data-map-view-impl={mapViewImpl}>
        {children}
      </div>
    ),
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));
vi.mock("@rnmapbox/navigation", () => ({
  NAVIGATION_MAP_VIEW_IMPL: "navigation",
  NavigationViewport: ({
    routeLineStyle,
  }: {
    routeLineStyle: { color: string };
  }) => (
    <span
      data-testid="navigation-viewport"
      data-route-color={routeLineStyle.color}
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

afterEach(cleanup);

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

function mapWithRoute(routeValue: Route | null) {
  return (
    <RideMap
      accessToken="pk.test"
      position={null}
      members={[]}
      route={routeValue}
      destination={null}
      navigationActive={false}
      focusedCoordinate={null}
      stopMode={false}
      onLocate={vi.fn(async () => false)}
      onRecenter={vi.fn()}
      onAddStop={vi.fn()}
      onSearchResultPress={vi.fn()}
    />
  );
}

it("keeps the highlighted navigation viewport mounted while clearing a route", () => {
  const view = render(mapWithRoute(route));
  const map = screen.getByTestId("mapview");
  const viewport = screen.getByTestId("navigation-viewport");
  expect(map.getAttribute("data-map-view-impl")).toBe("navigation");
  expect(viewport.parentElement).toBe(map);
  expect(viewport.getAttribute("data-route-color")).toBe(colors.primary);

  view.rerender(mapWithRoute(null));
  expect(screen.getByTestId("mapview")).toBe(map);
  expect(screen.getByTestId("navigation-viewport").parentElement).toBe(map);
});
