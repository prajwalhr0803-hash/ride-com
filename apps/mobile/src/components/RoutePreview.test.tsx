import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

vi.mock("react-native", () => ({
  Pressable: ({
    children,
    onPress,
  }: {
    children?: ReactNode;
    onPress?: () => void;
  }) => <button onClick={() => onPress?.()}>{children}</button>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("./Icon", () => ({ Icon: () => null }));

import type { Route } from "../navigation/types";
import { RoutePreview } from "./RoutePreview";

const route: Route = {
  id: "route-1",
  geometry: { type: "LineString", coordinates: [[77.5, 12.9], [77.6, 13]] },
  distanceMeters: 2400,
  durationSeconds: 900,
  legs: [],
};

function renderPreview(overrides: Partial<ComponentProps<typeof RoutePreview>> = {}) {
  return render(
    <RoutePreview
      route={route}
      suggestedRoute={null}
      timeSavedSeconds={0}
      hasNavigated={false}
      loading={false}
      onStart={vi.fn()}
      onEnd={vi.fn()}
      onAcceptSuggestion={vi.fn()}
      onRejectSuggestion={vi.fn()}
      {...overrides}
    />,
  );
}

describe("RoutePreview", () => {
  it("shows the route distance and estimated arrival", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 18, 0));
    renderPreview();
    expect(screen.getByText("2.4 km")).toBeTruthy();
    expect(screen.getByText("ETA 6:15 PM")).toBeTruthy();
  });

  it("lets a rider accept an alternative or keep the current route", () => {
    const accept = vi.fn();
    const reject = vi.fn();
    renderPreview({
      suggestedRoute: { ...route, id: "route-2", durationSeconds: 600 },
      onAcceptSuggestion: accept,
      onRejectSuggestion: reject,
    });

    expect(screen.getByText("Saves 5 min")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep current route" }));
    expect(accept).toHaveBeenCalledOnce();
    expect(reject).toHaveBeenCalledOnce();
  });
});
