import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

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

describe("SosButton", () => {
  it("sends SOS immediately on press", () => {
    const onSos = vi.fn();
    render(<SosButton onSos={onSos} />);
    fireEvent.click(screen.getByText("SOS"));
    expect(onSos).toHaveBeenCalledTimes(1);
  });

  it("renders SOS button with alert icon", () => {
    render(<SosButton onSos={vi.fn()} />);
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByRole("button", { name: "SOS" })).toBeTruthy();
  });
});
