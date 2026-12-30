import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  Pressable: ({ children, onPress, accessibilityLabel }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => <button aria-label={accessibilityLabel} onClick={() => onPress?.()}>{children}</button>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("./Icon", () => ({ Icon: () => null }));

import { StopArrivalPanel } from "./StopArrivalPanel";

afterEach(cleanup);

describe("StopArrivalPanel", () => {
  it("offers End navigation and Next stop with the following label", () => {
    const onProceedToNextStop = vi.fn();
    const onEndNavigation = vi.fn();
    render(
      <StopArrivalPanel
        stopLabel="Customer A"
        positionLabel="Stop 1 of 3"
        nextStopLabel="Customer B"
        onProceedToNextStop={onProceedToNextStop}
        onEndNavigation={onEndNavigation}
      />,
    );
    expect(screen.getByText("Stop 1 of 3")).toBeTruthy();
    expect(screen.getByText("Arrived at Customer A")).toBeTruthy();
    expect(screen.getByText("Next: Customer B")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Proceed to Customer B" }));
    fireEvent.click(screen.getByRole("button", { name: "End navigation" }));
    expect(onProceedToNextStop).toHaveBeenCalledOnce();
    expect(onEndNavigation).toHaveBeenCalledOnce();
  });

  it("last stop offers Finish instead of Next stop", () => {
    render(
      <StopArrivalPanel
        stopLabel="Customer C"
        positionLabel="Stop 3 of 3"
        nextStopLabel={null}
        onProceedToNextStop={vi.fn()}
        onEndNavigation={vi.fn()}
      />,
    );
    expect(screen.getByText("That's every stop on this route")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Finish route" })).toBeTruthy();
  });
});
