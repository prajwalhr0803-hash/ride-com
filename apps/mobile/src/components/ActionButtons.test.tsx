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
    accessibilityLabel,
    accessibilityRole,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    accessibilityRole?: string;
  }) => (
    <button
      aria-label={accessibilityLabel}
      role={accessibilityRole}
      onClick={() => void onPress?.()}
    >
      {children}
    </button>
  ),
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

import { ActionButtons } from "./ActionButtons";

describe("ActionButtons", () => {
  it("renders all action buttons", () => {
    render(
      <ActionButtons
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download offline" })).toBeTruthy();
  });

  it("calls onPullover when pull over button is pressed", () => {
    const onPullover = vi.fn();
    render(
      <ActionButtons
        onSos={vi.fn()}
        onPullover={onPullover}
        onDownloadOffline={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText("Pull over"));
    expect(onPullover).toHaveBeenCalledTimes(1);
  });

  it("calls onSos when SOS button is pressed", () => {
    const onSos = vi.fn();
    render(
      <ActionButtons
        onSos={onSos}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText("SOS"));
    expect(onSos).toHaveBeenCalledTimes(1);
  });

  it("calls onDownloadOffline when download button is pressed", () => {
    const onDownloadOffline = vi.fn();
    render(
      <ActionButtons
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={onDownloadOffline}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Download offline" }));
    expect(onDownloadOffline).toHaveBeenCalledTimes(1);
  });
});
