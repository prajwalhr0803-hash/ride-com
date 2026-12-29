import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { usePlaceSearchMock } = vi.hoisted(() => ({ usePlaceSearchMock: vi.fn() }));

vi.mock("react-native", () => ({
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TextInput: ({ value, onChangeText, placeholder }: {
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
  TouchableOpacity: ({ children, onPress, accessibilityLabel }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => <button aria-label={accessibilityLabel} onClick={onPress}>{children}</button>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: { create: (styles: unknown) => styles },
}));
vi.mock("../utils/usePlaceSearch", () => ({ usePlaceSearch: usePlaceSearchMock }));
vi.mock("./Icon", () => ({ Icon: () => null }));

import { DestinationSearch } from "./DestinationSearch";

describe("DestinationSearch", () => {
  const onQueryChange = vi.fn();
  const onResultPress = vi.fn();
  const onClose = vi.fn();

  beforeEach(() => {
    usePlaceSearchMock.mockReset().mockReturnValue({
      results: [{ label: "Brigade Road, Bengaluru", coordinate: [77.6, 12.9] }],
      loading: false,
      complete: true,
      error: "",
      retry: vi.fn(),
    });
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("sends a selected destination to route planning and closes search", () => {
    render(
      <DestinationSearch
        accessToken="pk.test"
        query="Brigade"
        onQueryChange={onQueryChange}
        onResultPress={onResultPress}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go to Brigade Road, Bengaluru" }));
    expect(onResultPress).toHaveBeenCalledWith([77.6, 12.9]);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("in stop mode, uses the optional stop name as the stop label", () => {
    const onAddStop = vi.fn();
    const onStopNameChange = vi.fn();
    render(
      <DestinationSearch
        accessToken="pk.test"
        query="Brigade"
        onQueryChange={onQueryChange}
        onResultPress={onResultPress}
        onAddStop={onAddStop}
        onClose={onClose}
        stopMode
        stopName="Tea break"
        onStopNameChange={onStopNameChange}
      />,
    );
    expect(screen.getByPlaceholderText("Stop name (optional)")).toBeTruthy();
    expect(screen.getByPlaceholderText("Search stops…")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Go to Brigade Road, Bengaluru" }));
    expect(onAddStop).toHaveBeenCalledWith([77.6, 12.9], "Tea break");
    expect(onResultPress).not.toHaveBeenCalled();
  });

  it("in stop mode without a name, falls back to the place label", () => {
    const onAddStop = vi.fn();
    render(
      <DestinationSearch
        accessToken="pk.test"
        query="Brigade"
        onQueryChange={onQueryChange}
        onResultPress={onResultPress}
        onAddStop={onAddStop}
        onClose={onClose}
        stopMode
        stopName=""
        onStopNameChange={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go to Brigade Road, Bengaluru" }));
    expect(onAddStop).toHaveBeenCalledWith([77.6, 12.9], "Brigade Road, Bengaluru");
  });

  it("shows a recoverable search error", () => {
    const retry = vi.fn();
    usePlaceSearchMock.mockReturnValue({
      results: [],
      loading: false,
      complete: true,
      error: "Search failed — check your network and retry.",
      retry,
    });
    render(
      <DestinationSearch
        accessToken="pk.test"
        query="Brigade"
        onQueryChange={onQueryChange}
        onResultPress={onResultPress}
        onClose={onClose}
      />,
    );
    expect(screen.getByText("Search failed — check your network and retry.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
