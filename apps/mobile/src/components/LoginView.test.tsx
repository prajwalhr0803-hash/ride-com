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

import { LoginView } from "./LoginView";

describe("LoginView", () => {
  it("submits the trimmed token on Sign in", () => {
    const onLogin = vi.fn();
    render(<LoginView onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText("Google ID token"), {
      target: { value: "  abc123  " },
    });
    fireEvent.click(screen.getByText("Sign in"));
    expect(onLogin).toHaveBeenCalledWith("abc123");
  });

  it("disables Sign in while busy and shows errors", () => {
    render(<LoginView onLogin={vi.fn()} busy error="Login failed" />);
    expect(screen.getByText("Signing in…")).toBeTruthy();
    expect(
      (screen.getByText("Signing in…").closest("button") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(screen.getByText("Login failed")).toBeTruthy();
  });
});
