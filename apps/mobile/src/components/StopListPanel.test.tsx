import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: ({
    value,
    onChangeText,
    placeholder,
  }: {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
  }) => (
    <input
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChangeText?.(event.target.value)}
    />
  ),
  TouchableOpacity: ({
    children,
    onPress,
    disabled,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    disabled?: boolean;
  }) => <button disabled={disabled} onClick={() => void onPress?.()}>{children}</button>,
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name, children }: { name?: string; children?: ReactNode }) => (
    <span data-testid={`icon-${name}`}>{children ?? name}</span>
  ),
}));

import { StopListPanel } from "./StopListPanel";
import type { RouteStopItem } from "./StopListPanel";

const stops: RouteStopItem[] = [
  { id: "s1", type: "fuel", lat: 12.9716, lng: 77.5946, label: "Fuel Stop", order: 0 },
  { id: "s2", type: "food", lat: 13.0, lng: 77.6, label: "Food Stop", order: 1 },
];

const latestFix = { lat: 12.9716, lng: 77.5946 };

describe("StopListPanel", () => {
  it("renders stops list and header", () => {
    render(
      <StopListPanel
        stops={stops}
        latestFix={latestFix}
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
      />,
    );
    expect(screen.getByText("Route")).toBeTruthy();
    expect(screen.getByText("Fuel Stop")).toBeTruthy();
    expect(screen.getByText("Food Stop")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
  });

  it("shows empty state when no stops", () => {
    render(
      <StopListPanel
        stops={[]}
        latestFix={latestFix}
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
      />,
    );
    expect(screen.getByText("No stops yet")).toBeTruthy();
    expect(screen.getByText("Add a stop at your current location.")).toBeTruthy();
  });

  it("filters stops by search", () => {
    render(
      <StopListPanel
        stops={stops}
        latestFix={latestFix}
        onAddStop={vi.fn()}
        onSelectStop={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("Search stops…"), {
      target: { value: "fuel" },
    });
    expect(screen.getByText("Fuel Stop")).toBeTruthy();
    expect(screen.queryByText("Food Stop")).toBeNull();
  });

  it("calls onAddStop when Add stop is pressed", () => {
    const onAddStop = vi.fn();
    render(
      <StopListPanel
        stops={[]}
        latestFix={latestFix}
        onAddStop={onAddStop}
        onSelectStop={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("fuel / food / rest"), {
      target: { value: "rest" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add stop" }));
    expect(onAddStop).toHaveBeenCalledWith({
      lat: 12.9716,
      lng: 77.5946,
      type: "rest",
    });
  });

  it("disables Add stop when no latestFix", () => {
    const onAddStop = vi.fn();
    render(
      <StopListPanel
        stops={[]}
        latestFix={null}
        onAddStop={onAddStop}
        onSelectStop={vi.fn()}
      />,
    );
    const button = screen.getByRole("button", { name: "Add stop" });
    expect(button.getAttribute("disabled")).toBe("");
  });

  it("calls onSelectStop when a stop row is pressed", () => {
    const onSelectStop = vi.fn();
    render(
      <StopListPanel
        stops={stops}
        latestFix={latestFix}
        onAddStop={vi.fn()}
        onSelectStop={onSelectStop}
      />,
    );
    fireEvent.click(screen.getByText("Fuel Stop").closest("button")!);
    expect(onSelectStop).toHaveBeenCalledWith(stops[0]);
  });
});
