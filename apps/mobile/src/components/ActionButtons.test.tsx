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
        onSos={vi.fn()}
        onPullover={vi.fn()}
        onDownloadOffline={vi.fn()}
      />,
    );
    expect(screen.getByText("Pull over")).toBeTruthy();
    expect(screen.getByText("SOS")).toBeTruthy();
    expect(screen.getByText("Download offline")).toBeTruthy();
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
    fireEvent.click(screen.getByText("Download offline"));
    expect(onDownloadOffline).toHaveBeenCalledTimes(1);
  });
});
