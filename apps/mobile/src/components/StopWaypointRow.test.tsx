import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: ({ value, onChangeText, placeholder, accessibilityLabel }: {
    value?: string;
    onChangeText?: (text: string) => void;
    placeholder?: string;
    accessibilityLabel?: string;
  }) => (
    <input
      aria-label={accessibilityLabel}
      placeholder={placeholder}
      value={value ?? ""}
      onChange={(event) => onChangeText?.(event.target.value)}
    />
  ),
  TouchableOpacity: ({ children, onPress, accessibilityLabel, disabled }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    disabled?: boolean;
  }) => (
    <button aria-label={accessibilityLabel} disabled={disabled} onClick={() => onPress?.()}>
      {children}
    </button>
  ),
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("./Icon", () => ({ Icon: ({ name }: { name: string }) => <span>{name}</span> }));

import { StopWaypointRow } from "./StopWaypointRow";
import type { RouteStop } from "../route/route";

afterEach(cleanup);

const stop: RouteStop = {
  id: "s1", type: "custom", lat: 12.98, lng: 77.6, label: "Customer A",
  order: 0, priority: "urgent", status: "pending", due: "09:00",
};

function renderRow(overrides: Partial<Parameters<typeof StopWaypointRow>[0]> = {}) {
  return render(
    <StopWaypointRow
      stop={stop}
      index={1}
      onMoveStop={vi.fn()}
      onUpdateStop={vi.fn()}
      onDeleteStop={vi.fn()}
      {...overrides}
    />,
  );
}

describe("StopWaypointRow", () => {
  it("shows urgent badge, due time, and moves up", () => {
    const onMoveStop = vi.fn();
    renderRow({ onMoveStop });
    expect(screen.getByText("!")).toBeTruthy();
    expect(screen.getByText("Customer A")).toBeTruthy();
    expect(screen.getByText("Due 09:00")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Move Customer A up" }));
    expect(onMoveStop).toHaveBeenCalledWith(1, 0);
  });

  it("edits inline and saves address/due/priority", () => {
    const onUpdateStop = vi.fn();
    renderRow({ onUpdateStop });
    fireEvent.click(screen.getByRole("button", { name: "Edit stop Customer A" }));
    fireEvent.change(screen.getByLabelText("Stop address"), { target: { value: "New depot" } });
    fireEvent.change(screen.getByLabelText("Due time"), { target: { value: "11:30" } });
    fireEvent.click(screen.getByRole("button", { name: "Normal" }));
    fireEvent.click(screen.getByRole("button", { name: "Save stop" }));
    expect(onUpdateStop).toHaveBeenCalledWith("s1", { label: "New depot", due: "11:30", priority: "normal" });
  });

  it("confirms removal inline before deleting", () => {
    const onDeleteStop = vi.fn();
    renderRow({ onDeleteStop });
    fireEvent.click(screen.getByRole("button", { name: "Remove Customer A" }));
    expect(screen.getByText("Remove this stop?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Keep stop" }));
    expect(onDeleteStop).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Remove Customer A" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete stop" }));
    expect(onDeleteStop).toHaveBeenCalledWith("s1");
  });
});
