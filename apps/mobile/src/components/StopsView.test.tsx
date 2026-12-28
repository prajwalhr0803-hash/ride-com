import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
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
  }) => (
    <button disabled={disabled} onClick={() => void onPress?.()}>
      {children}
    </button>
  ),
  StyleSheet: { create: (styles: unknown) => styles },
}));

import { StopsView } from "./StopsView";

const stops = [
  { id: "s1", type: "fuel", lat: 12.9716, lng: 77.5946, addedBy: "u1", createdAt: 1000 },
  { id: "s2", type: "food", lat: 13.0, lng: 77.6, addedBy: "u2", createdAt: 2000 },
];

describe("StopsView", () => {
  it("lists stops and shows close button", () => {
    const onClose = vi.fn();
    render(<StopsView stops={stops} latestFix={{ lat: 1, lng: 2 }} onAddStop={vi.fn()} onClose={onClose} />);
    expect(screen.getByText("Stops (2)")).toBeTruthy();
    expect(screen.getByText("fuel")).toBeTruthy();
    expect(screen.getByText("food")).toBeTruthy();
    expect(screen.getByText(/12\.9716, 77\.5946/)).toBeTruthy();
    expect(screen.getByText("✕")).toBeTruthy();
  });

  it("shows empty state when there are no stops", () => {
    render(<StopsView stops={[]} latestFix={{ lat: 1, lng: 2 }} onAddStop={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText("Stops (0)")).toBeTruthy();
    expect(screen.getByText("No stops yet. Start tracking, then add one below.")).toBeTruthy();
  });

  it("calls onAddStop with latest fix coords and entered type", () => {
    const onAddStop = vi.fn();
    render(<StopsView stops={[]} latestFix={{ lat: 12.5, lng: 77.3 }} onAddStop={onAddStop} onClose={vi.fn()} />);
    fireEvent.change(screen.getByPlaceholderText("fuel / food / rest"), {
      target: { value: "food" },
    });
    fireEvent.click(screen.getByText("Add stop").closest("button") as HTMLButtonElement);
    expect(onAddStop).toHaveBeenCalledWith({ lat: 12.5, lng: 77.3, type: "food" });
  });

  it("disables Add stop when no GPS fix", () => {
    const onAddStop = vi.fn();
    render(<StopsView stops={[]} latestFix={null} onAddStop={onAddStop} onClose={vi.fn()} />);
    const button = screen.getByText("Add stop").closest("button") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(screen.getByText("Start tracking to get a GPS fix first.")).toBeTruthy();
  });

  it("shows errors", () => {
    render(<StopsView stops={[]} latestFix={{ lat: 1, lng: 2 }} onAddStop={vi.fn()} onClose={vi.fn()} error="Add failed" />);
    expect(screen.getByText("Add failed")).toBeTruthy();
  });
});
