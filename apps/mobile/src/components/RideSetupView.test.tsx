import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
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
  Pressable: ({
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

vi.mock("./Icon", () => ({
  Icon: () => <span aria-hidden="true" />,
}));

import { RideSetupView } from "./RideSetupView";

describe("RideSetupView", () => {
  it("creates a ride with the chosen invite code", () => {
    const onCreateRide = vi.fn();
    render(
      <RideSetupView userName="Asha" onCreateRide={onCreateRide} onJoinRide={vi.fn()} />,
    );
    expect(screen.getByText("Signed in as Asha")).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText("e.g. HIGHLAND-24"), {
      target: { value: "north-ride" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create ride" }));
    expect(onCreateRide).toHaveBeenCalledWith("north-ride");
  });

  it("switches to a focused join form and joins by invite code", () => {
    const onJoinRide = vi.fn();
    render(
      <RideSetupView userName="Asha" onCreateRide={vi.fn()} onJoinRide={onJoinRide} />,
    );
    fireEvent.click(screen.getByText("Join a ride"));
    fireEvent.change(screen.getByPlaceholderText("e.g. HIGHLAND-24"), {
      target: { value: " crew-42 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Join ride" }));
    expect(onJoinRide).toHaveBeenCalledWith("crew-42");
  });

  it("disables the primary action for an empty code or while busy", () => {
    const { rerender } = render(
      <RideSetupView userName="Asha" onCreateRide={vi.fn()} onJoinRide={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Create ride" }).hasAttribute("disabled")).toBe(true);

    rerender(
      <RideSetupView userName="Asha" onCreateRide={vi.fn()} onJoinRide={vi.fn()} busy />,
    );
    expect(screen.getByRole("button", { name: "One moment…" }).hasAttribute("disabled")).toBe(true);
  });

  it("renders a recoverable error message", () => {
    render(
      <RideSetupView
        userName="Asha"
        onCreateRide={vi.fn()}
        onJoinRide={vi.fn()}
        error="Could not join that ride — check the ride ID."
      />,
    );
    expect(screen.getByText(/Could not join that ride/)).toBeTruthy();
  });
});
