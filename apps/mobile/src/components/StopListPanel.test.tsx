import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TouchableOpacity: ({
    children,
    onPress,
    accessibilityLabel,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => (
    <button aria-label={accessibilityLabel} onClick={() => void onPress?.()}>
      {children}
    </button>
  ),
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span>{name}</span>,
}));

import { StopListPanel } from "./StopListPanel";
import type { RouteStopItem } from "./StopListPanel";

const stops: RouteStopItem[] = [
  { id: "s1", type: "fuel", lat: 12.9716, lng: 77.5946, label: "Fuel Stop", order: 0 },
  { id: "s2", type: "food", lat: 13.0, lng: 77.6, label: "Food Stop", order: 1 },
];

describe("StopListPanel", () => {
  it("renders stops list and header", () => {
    render(
      <StopListPanel stops={stops} onSelectStop={vi.fn()} onMoveStop={vi.fn()} />,
    );
    expect(screen.getByText("Route stops")).toBeTruthy();
    expect(screen.getByText("Fuel Stop")).toBeTruthy();
    expect(screen.getByText("Food Stop")).toBeTruthy();
  });

  it("shows empty state when no stops", () => {
    render(<StopListPanel stops={[]} onSelectStop={vi.fn()} onMoveStop={vi.fn()} />);
    expect(screen.getByText("No stops yet")).toBeTruthy();
    expect(screen.getByText("Add a stop from the search bar on the map.")).toBeTruthy();
  });

  it("has no search box of its own — adding hands off to the unified search", () => {
    render(<StopListPanel stops={stops} onSelectStop={vi.fn()} onMoveStop={vi.fn()} />);
    expect(screen.queryByPlaceholderText(/Search stops/)).toBeNull();
    expect(screen.queryByPlaceholderText(/fuel \/ food/)).toBeNull();
  });

  it("calls onRequestAddStop when Add a stop is pressed", () => {
    const onRequestAddStop = vi.fn();
    render(
      <StopListPanel
        stops={[]}
        onSelectStop={vi.fn()}
        onMoveStop={vi.fn()}
        onRequestAddStop={onRequestAddStop}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add a stop" }));
    expect(onRequestAddStop).toHaveBeenCalledOnce();
  });

  it("calls onSelectStop when a stop row is pressed", () => {
    const onSelectStop = vi.fn();
    render(<StopListPanel stops={stops} onSelectStop={onSelectStop} onMoveStop={vi.fn()} />);
    fireEvent.click(screen.getByText("Fuel Stop").closest("button")!);
    expect(onSelectStop).toHaveBeenCalledWith(stops[0]);
  });
});
