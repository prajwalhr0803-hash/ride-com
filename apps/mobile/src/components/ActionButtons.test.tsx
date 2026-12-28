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
  }: {
    children?: ReactNode;
    onPress?: () => void;
  }) => <button onClick={() => void onPress?.()}>{children}</button>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import { ActionButtons } from "./ActionButtons";

describe("ActionButtons", () => {
  it("renders all action buttons", () => {
    render(
      <ActionButtons
        tracking={false}
        onToggleTracking={vi.fn()}
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    expect(screen.getByText("Start tracking")).toBeTruthy();
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByText("Download offline")).toBeTruthy();
  });

  it("shows Stop tracking when tracking is active", () => {
    render(
      <ActionButtons
        tracking={true}
        onToggleTracking={vi.fn()}
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    expect(screen.getByText("Stop tracking")).toBeTruthy();
  });

  it("calls onToggleTracking when tracking button is pressed", () => {
    const onToggleTracking = vi.fn();
    render(
      <ActionButtons
        tracking={false}
        onToggleTracking={onToggleTracking}
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText("Start tracking"));
    expect(onToggleTracking).toHaveBeenCalledTimes(1);
  });

  it("calls onSos when SOS countdown completes", async () => {
    vi.useFakeTimers();
    const onSos = vi.fn();
    render(
      <ActionButtons
        tracking={false}
        onToggleTracking={vi.fn()}
        onSos={onSos}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByText("SOS"));
    expect(screen.getByText(/SOS in 5s/)).toBeTruthy();
    expect(onSos).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5000);
    expect(onSos).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
