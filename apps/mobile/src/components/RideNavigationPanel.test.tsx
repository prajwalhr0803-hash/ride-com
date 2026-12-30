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
      suggestedRoute={null}
      timeSavedSeconds={0}
      riderCount={2}
      planning={false}
      hasNavigated={false}
      loading={false}
      onStart={vi.fn()}
      onExit={vi.fn()}
      onEnd={vi.fn()}
      onAcceptSuggestion={vi.fn()}
      onRejectSuggestion={vi.fn()}
      {...overrides}
    />,
  );
}

describe("RideNavigationPanel", () => {
  it("shows a route summary and starts guidance", () => {
    const onStart = vi.fn();
    renderPanel({ onStart });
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

  it("offers a manual Arrived action during guidance when wired", () => {
    const onArrived = vi.fn();
    renderPanel({ active: true, onArrived });
    fireEvent.click(screen.getByRole("button", { name: "Arrived at stop" }));
    expect(onArrived).toHaveBeenCalledOnce();
  });

  it("shows progress while a selected destination is being routed", () => {
    renderPanel({ route: null, planning: true });
    expect(screen.getByText("Finding route…")).toBeTruthy();
  });

  it("shows the rider count inside active guidance", () => {
    renderPanel({ active: true, riderCount: 3 });
    expect(screen.getByText("Ride active · 3 riders")).toBeTruthy();
  });
});
