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
    accessibilityLabel,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => <button aria-label={accessibilityLabel} onClick={() => onPress?.()}>{children}</button>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("./Icon", () => ({ Icon: () => null }));

import { RoutePreview, cumulativeLegs } from "./RoutePreview";
import type { RouteStop } from "../route/route";

const stops: RouteStop[] = [
  { id: "s1", type: "custom", lat: 12.98, lng: 77.6, label: "Stop three", order: 0, priority: "urgent", status: "pending", due: "09:00" },
  { id: "s2", type: "custom", lat: 13.0, lng: 77.65, label: "Stop two", order: 1, priority: "normal", status: "pending" },
];
const origin = { lat: 12.97, lng: 77.59 };

function renderPreview(overrides: Partial<ComponentProps<typeof RoutePreview>> = {}) {
  return render(
    <RoutePreview
      stops={stops}
      origin={origin}
      orderMode="fastest"
      onOrderModeChange={vi.fn()}
      onEditStops={vi.fn()}
      onStartNavigation={vi.fn()}
      {...overrides}
    />,
  );
}

describe("RoutePreview", () => {
  it("shows total, ordered stops with ETA/distance, and start actions", () => {
    renderPreview();
    expect(screen.getByText("Route preview")).toBeTruthy();
    expect(screen.getByText(/Total:/)).toBeTruthy();
    expect(screen.getByText("1 ! Stop three")).toBeTruthy();
    expect(screen.getByText("2 Stop two")).toBeTruthy();
    expect(screen.getAllByText(/ETA .* · /).length).toBe(2);
    expect(screen.getByRole("button", { name: /Start navigation/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Edit stops/ })).toBeTruthy();
  });

  it("toggles between Fastest and Keep my order", () => {
    const onOrderModeChange = vi.fn();
    renderPreview({ onOrderModeChange });
    fireEvent.click(screen.getByRole("button", { name: "Keep my order" }));
    fireEvent.click(screen.getByRole("button", { name: "Fastest" }));
    expect(onOrderModeChange).toHaveBeenCalledWith("manual");
    expect(onOrderModeChange).toHaveBeenCalledWith("fastest");
  });

  it("calls edit/start handlers", () => {
    const onEditStops = vi.fn();
    const onStartNavigation = vi.fn();
    renderPreview({ onEditStops, onStartNavigation });
    fireEvent.click(screen.getByRole("button", { name: /Edit stops/ }));
    fireEvent.click(screen.getByRole("button", { name: /Start navigation/ }));
    expect(onEditStops).toHaveBeenCalledOnce();
    expect(onStartNavigation).toHaveBeenCalledOnce();
  });

  it("cumulativeLegs grows monotonically from the origin", () => {
    const legs = cumulativeLegs(stops, origin);
    expect(legs[0].cumulativeMeters).toBeGreaterThan(0);
    expect(legs[1].cumulativeMeters).toBeGreaterThan(legs[0].cumulativeMeters);
  });
});
