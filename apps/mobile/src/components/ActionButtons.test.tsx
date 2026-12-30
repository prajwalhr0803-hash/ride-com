import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

const baseProps = {
  onSos: vi.fn(),
  onPullover: vi.fn(),
  onDownloadOffline: vi.fn(),
  onMediaPlayPause: vi.fn(),
  onMediaNext: vi.fn(),
  onMediaPrevious: vi.fn(),
  onShareJamLink: vi.fn(),
};

describe("ActionButtons", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all action buttons including media controls", () => {
    render(<ActionButtons {...baseProps} />);
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download offline" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous track" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Play / pause" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next track" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Share jam link" })).toBeTruthy();
  });

  it("calls onPullover when pull over button is pressed", () => {
    const onPullover = vi.fn();
    render(<ActionButtons {...baseProps} onPullover={onPullover} />);
    fireEvent.click(screen.getByText("Pull over"));
    expect(onPullover).toHaveBeenCalledTimes(1);
  });

  it("calls onSos when SOS button is pressed", () => {
    const onSos = vi.fn();
    render(<ActionButtons {...baseProps} onSos={onSos} />);
    fireEvent.click(screen.getByText("SOS"));
    expect(onSos).toHaveBeenCalledTimes(1);
  });

  it("calls onDownloadOffline when download button is pressed", () => {
    const onDownloadOffline = vi.fn();
    render(<ActionButtons {...baseProps} onDownloadOffline={onDownloadOffline} />);
    fireEvent.click(screen.getByRole("button", { name: "Download offline" }));
    expect(onDownloadOffline).toHaveBeenCalledTimes(1);
  });

  it("calls onMediaPlayPause when play/pause is pressed", () => {
    const onMediaPlayPause = vi.fn();
    render(<ActionButtons {...baseProps} onMediaPlayPause={onMediaPlayPause} />);
    fireEvent.click(screen.getByRole("button", { name: "Play / pause" }));
    expect(onMediaPlayPause).toHaveBeenCalledTimes(1);
  });

  it("calls onMediaNext when next track is pressed", () => {
    const onMediaNext = vi.fn();
    render(<ActionButtons {...baseProps} onMediaNext={onMediaNext} />);
    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    expect(onMediaNext).toHaveBeenCalledTimes(1);
  });

  it("calls onMediaPrevious when previous track is pressed", () => {
    const onMediaPrevious = vi.fn();
    render(<ActionButtons {...baseProps} onMediaPrevious={onMediaPrevious} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous track" }));
    expect(onMediaPrevious).toHaveBeenCalledTimes(1);
  });
});
