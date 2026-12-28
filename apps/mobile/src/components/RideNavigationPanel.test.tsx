import type { ComponentProps, ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));
vi.mock("../navigation/NavigationView", () => ({
  NavigationView: () => <div>Turn guidance</div>,
}));

import type { NavigationState, Route } from "../navigation/types";
import { RideNavigationPanel } from "./RideNavigationPanel";

const route: Route = {
  id: "route-1",
  geometry: { type: "LineString", coordinates: [[77.5, 12.9], [77.6, 13]] },
  distanceMeters: 2400,
  durationSeconds: 900,
  legs: [],
};
const state: NavigationState = {
  status: "navigating",
  currentLegIndex: 0,
  currentStepIndex: 0,
  distanceToNextTurnMeters: 300,
  distanceRemainingMeters: 2400,
  durationRemainingSeconds: 900,
};

function renderPanel(overrides: Partial<ComponentProps<typeof RideNavigationPanel>> = {}) {
  return render(
    <RideNavigationPanel
      state={state}
      active={false}
      route={route}
      selectingDestination={false}
      planning={false}
      hasNavigated={false}
      onStart={vi.fn()}
      onExit={vi.fn()}
      onEnd={vi.fn()}
      onPlan={vi.fn()}
      onCancelSelection={vi.fn()}
      {...overrides}
    />,
  );
}

describe("RideNavigationPanel", () => {
  it("shows a route summary and starts guidance", () => {
    const onStart = vi.fn();
    renderPanel({ onStart });
    expect(screen.getByText("2.4 km")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Start" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("offers Resume after guidance has been exited", () => {
    renderPanel({ hasNavigated: true });
    expect(screen.getByRole("button", { name: "Resume" })).toBeTruthy();
  });

  it("keeps an explicit exit and end action during guidance", () => {
    const onExit = vi.fn();
    const onEnd = vi.fn();
    renderPanel({ active: true, onExit, onEnd });
    fireEvent.click(screen.getByRole("button", { name: "Exit navigation" }));
    fireEvent.click(screen.getByRole("button", { name: "End route" }));
    expect(onExit).toHaveBeenCalledOnce();
    expect(onEnd).toHaveBeenCalledOnce();
    expect(screen.getByText("Turn guidance")).toBeTruthy();
  });

  it("shows destination selection guidance and can cancel", () => {
    const onCancelSelection = vi.fn();
    renderPanel({ route: null, selectingDestination: true, onCancelSelection });
    expect(screen.getByText("Long-press the map to set a destination")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel route selection" }));
    expect(onCancelSelection).toHaveBeenCalledOnce();
  });
});
