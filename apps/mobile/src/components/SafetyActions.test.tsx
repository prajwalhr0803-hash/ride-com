import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Pressable: ({ children, onPress, accessibilityLabel }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    style?: unknown;
  }) => (
    <button aria-label={accessibilityLabel} onClick={() => void onPress?.()}>
      {children}
    </button>
  ),
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("./Icon", () => ({ Icon: ({ name }: { name: string }) => <span>{name}</span> }));

import { SafetyActions } from "./SafetyActions";

describe("SafetyActions", () => {
  it("renders central SOS and side pull-over with the bike icon", () => {
    const onSos = vi.fn();
    const onPullover = vi.fn();
    const onInviteViewer = vi.fn();
    render(<SafetyActions onSos={onSos} onPullover={onPullover} onInviteViewer={onInviteViewer} />);
    expect(screen.getByText("Bike")).toBeTruthy();
    expect(screen.getByText("Pull over")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "SOS" }));
    fireEvent.click(screen.getByRole("button", { name: "Pull over" }));
    fireEvent.click(screen.getByRole("button", { name: "Invite viewer" }));
    expect(screen.getByRole("button", { name: "Invite viewer" })).toBeTruthy();
    expect(onSos).toHaveBeenCalledOnce();
    expect(onPullover).toHaveBeenCalledOnce();
    expect(onInviteViewer).toHaveBeenCalledOnce();
  });
});
