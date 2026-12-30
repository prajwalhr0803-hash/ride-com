import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { NavigationState } from "./types";
import { NavigationView } from "./NavigationView";

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("../components/Icon", () => ({
  Icon: ({ name }: { name: string }) => <span data-testid={`icon-${name}`} />,
}));

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

function idleState(): NavigationState {
  return {
    status: "idle",
    currentLegIndex: 0,
    currentStepIndex: 0,
    distanceToNextTurnMeters: 0,
    distanceRemainingMeters: 0,
    durationRemainingSeconds: 0,
  };
}

describe("NavigationView", () => {
  it("renders nothing when idle", () => {
    const { container } = render(<NavigationView state={idleState()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders arrived message", () => {
    render(<NavigationView state={idleState()} />);
    // idle renders nothing
    expect(screen.queryByText(/You have arrived/)).toBeNull();
  });

  it("renders arrived state", () => {
    render(<NavigationView state={{ ...idleState(), status: "arrived" }} />);
    expect(screen.getByText(/You have arrived/)).toBeTruthy();
  });

  it("renders off-route state", () => {
    render(<NavigationView state={{ ...idleState(), status: "off_route" }} />);
    expect(screen.getByText(/Off route/)).toBeTruthy();
    expect(screen.queryByText(/⚠️/)).toBeNull();
  });

  it("renders a rerouting notice", () => {
    render(<NavigationView state={{ ...idleState(), status: "rerouting" }} />);
    expect(screen.getByText("Finding a better route")).toBeTruthy();
  });

  it("renders turn instruction and distance when navigating", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 18, 0));
    const state: NavigationState = {
      ...idleState(),
      status: "navigating",
      distanceToNextTurnMeters: 500,
      distanceRemainingMeters: 4500,
      durationRemainingSeconds: 270,
      nextTurn: {
        type: "left",
        instruction: "Turn left onto Main St",
        distanceMeters: 500,
        durationSeconds: 30,
        streetName: "Main St",
      },
    };
    render(<NavigationView state={state} />);
    expect(screen.getByText("500 m")).toBeTruthy();
    expect(screen.getByText("Turn left onto Main St")).toBeTruthy();
    expect(screen.getByText("Main St")).toBeTruthy();
    expect(screen.getByText("ETA 6:04 PM")).toBeTruthy();
    expect(screen.getByText("4.5 km remaining · 4 min")).toBeTruthy();
  });

  it("renders distance in km when over 1000m", () => {
    const state: NavigationState = {
      ...idleState(),
      status: "navigating",
      distanceToNextTurnMeters: 1500,
      distanceRemainingMeters: 5000,
      durationRemainingSeconds: 600,
      nextTurn: {
        type: "right",
        instruction: "Turn right onto Oak Ave",
        distanceMeters: 1500,
        durationSeconds: 60,
        streetName: "Oak Ave",
      },
    };
    render(<NavigationView state={state} />);
    expect(screen.getByText("1.5 km")).toBeTruthy();
    expect(screen.getByText("Turn right onto Oak Ave")).toBeTruthy();
    expect(screen.getAllByTestId("icon-TurnRight").length).toBeGreaterThanOrEqual(1);
  });

  it("replaces compass directions with clear maneuvers and shows route savings", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 18, 0));
    const state: NavigationState = {
      ...idleState(),
      status: "navigating",
      distanceToNextTurnMeters: 500,
      distanceRemainingMeters: 4500,
      durationRemainingSeconds: 3600,
      nextTurn: {
        type: "depart",
        maneuverType: "depart",
        instruction: "Drive east on Main St",
        distanceMeters: 500,
        durationSeconds: 30,
      },
    };

    render(<NavigationView state={state} timeSavedSeconds={300} />);

    expect(screen.getByText("Continue straight")).toBeTruthy();
    expect(screen.queryByText("Drive east on Main St")).toBeNull();
    expect(screen.getByText("ETA 7:00 PM")).toBeTruthy();
    expect(screen.getByText("Saves 5 min")).toBeTruthy();
  });

  it("preserves fork and service-road guidance", () => {
    const state: NavigationState = {
      ...idleState(),
      status: "navigating",
      nextTurn: {
        type: "left",
        maneuverType: "fork",
        instruction: "Take the left fork onto Service Road",
        distanceMeters: 300,
        durationSeconds: 20,
      },
    };
    render(<NavigationView state={state} />);
    expect(screen.getByText("Take the left fork onto Service Road")).toBeTruthy();
  });
});
