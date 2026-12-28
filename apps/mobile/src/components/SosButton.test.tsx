import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TouchableOpacity: ({
    children,
    onPress,
  }: {
    children?: ReactNode;
    onPress?: () => void;
  }) => <button onClick={() => void onPress?.()}>{children}</button>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import { SosButton } from "./SosButton";

beforeEach(() => {
  vi.useFakeTimers();
});

describe("SosButton", () => {
  it("sends the SOS after the countdown when not cancelled", async () => {
    const onSos = vi.fn();
    render(<SosButton onSos={onSos} />);
    fireEvent.click(screen.getByText("SOS"));
    expect(screen.getByText(/SOS in 5s/)).toBeTruthy();
    await vi.advanceTimersByTimeAsync(5000);
    expect(onSos).toHaveBeenCalledTimes(1);
    expect(screen.getByText("SOS")).toBeTruthy();
  });

  it("cancels when tapped again during the countdown", () => {
    const onSos = vi.fn();
    render(<SosButton onSos={onSos} />);
    fireEvent.click(screen.getByText("SOS"));
    fireEvent.click(screen.getByText(/tap to cancel/));
    vi.advanceTimersByTime(10000);
    expect(onSos).not.toHaveBeenCalled();
    expect(screen.getByText("SOS")).toBeTruthy();
  });
});
