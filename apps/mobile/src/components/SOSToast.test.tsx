import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => {
  class ValueXY {
    y = { interpolate: vi.fn(() => 0) };
  }
  return {
    Animated: {
      View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
      ValueXY,
      event: () => () => {},
      timing: () => ({ start: vi.fn() }),
    },
    Dimensions: { get: () => ({ height: 800, width: 400 }) },
    PanResponder: { create: () => ({ panHandlers: {} }) },
    StyleSheet: { create: (styles: unknown) => styles },
    Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
    TouchableOpacity: ({
      children,
      onPress,
      accessibilityLabel,
    }: {
      children?: ReactNode;
      onPress?: () => void;
      accessibilityLabel?: string;
    }) => (
      <button aria-label={accessibilityLabel} onClick={onPress}>
        {children}
      </button>
    ),
    View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  };
});
vi.mock("./Icon", () => ({ Icon: () => null }));

import { SOSToast } from "./SOSToast";

const sosEvent = {
  userId: "rider-1",
  userName: "Rider One",
  lat: 12.9,
  lng: 77.6,
  triggeredAt: 1_767_000_000_000,
};

afterEach(cleanup);

describe("SOSToast", () => {
  it("can appear after rendering with no SOS event", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<SOSToast sosEvent={null} onDismiss={onDismiss} />);
    expect(screen.queryByText("SOS ALERT")).toBeNull();

    rerender(<SOSToast sosEvent={sosEvent} onDismiss={onDismiss} />);
    expect(screen.getByText("Rider One needs help")).toBeTruthy();
  });

  it("dismisses the alert when the rider taps Dismiss", () => {
    const onDismiss = vi.fn();
    render(<SOSToast sosEvent={sosEvent} onDismiss={onDismiss} />);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss SOS alert" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
