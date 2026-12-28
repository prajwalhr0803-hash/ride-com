import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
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

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import { LoginView } from "./LoginView";

describe("LoginView", () => {
  it("starts Google sign-in on tap", () => {
    const onGoogleLogin = vi.fn();
    render(<LoginView onGoogleLogin={onGoogleLogin} googleReady />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(onGoogleLogin).toHaveBeenCalledTimes(1);
  });

  it("disables the button and explains when not configured", () => {
    render(<LoginView onGoogleLogin={vi.fn()} googleReady={false} />);
    const button = screen
      .getByRole("button", { name: "Continue with Google" })
      .closest("button") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(screen.getByText(/not configured/)).toBeTruthy();
    expect(screen.getByText(/mobile\/.env/)).toBeTruthy();
  });

  it("shows busy state and errors", () => {
    render(
      <LoginView onGoogleLogin={vi.fn()} googleReady busy error="Login failed" />,
    );
    expect(screen.getByText("Signing in…")).toBeTruthy();
    expect(screen.getByText("Login failed")).toBeTruthy();
  });
});
