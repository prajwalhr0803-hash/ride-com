import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  Pressable: ({
    children,
    onPress,
    accessibilityState,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityState?: { selected?: boolean };
  }) => (
    <button aria-selected={accessibilityState?.selected} onClick={() => void onPress?.()}>
      {children}
    </button>
  ),
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("./Icon", () => ({
  Icon: () => <span aria-hidden="true" />,
}));

import { RideModeTabs } from "./RideModeTabs";

describe("RideModeTabs", () => {
  it("reports the selected mode and changes to the chosen ride flow", () => {
    const onModeChange = vi.fn();
    render(<RideModeTabs mode="create" onModeChange={onModeChange} />);
    expect(screen.getByText("Start a ride").closest("button")?.getAttribute("aria-selected")).toBe("true");
    fireEvent.click(screen.getByText("Join a ride"));
    expect(onModeChange).toHaveBeenCalledWith("join");
  });
});
