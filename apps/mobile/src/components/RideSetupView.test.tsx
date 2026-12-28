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

import { RideSetupView } from "./RideSetupView";

describe("RideSetupView", () => {
  it("creates a ride with the entered join code", () => {
    const onCreateRide = vi.fn();
    render(
      <RideSetupView userName="Asha" onCreateRide={onCreateRide} onJoinRide={vi.fn()} />,
    );
    expect(screen.getByText("Signed in as Asha")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("New ride join code"), {
      target: { value: "abc123" },
    });
    fireEvent.click(screen.getByText("Create ride"));
    expect(onCreateRide).toHaveBeenCalledWith("abc123");
  });

  it("joins a ride with the entered ride id", () => {
    const onJoinRide = vi.fn();
    render(
      <RideSetupView userName="Asha" onCreateRide={vi.fn()} onJoinRide={onJoinRide} />,
    );
    fireEvent.change(screen.getByPlaceholderText("Ride ID to join"), {
      target: { value: "ride-9" },
    });
    fireEvent.click(screen.getByText("Join ride"));
    expect(onJoinRide).toHaveBeenCalledWith("ride-9");
  });
});
