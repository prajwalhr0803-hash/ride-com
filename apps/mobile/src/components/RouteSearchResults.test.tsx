import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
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
vi.mock("./Icon", () => ({ Icon: () => null }));

import { RouteSearchResults } from "./RouteSearchResults";

afterEach(cleanup);

const base = {
  query: "MG",
  results: [{ label: "MG Road", coordinate: [77.6, 12.98] as [number, number], placeId: "a.1", placeTypes: ["address"] }],
  loading: false,
  complete: true,
  error: "",
  onRetry: vi.fn(),
  recentSearches: [],
  stops: [],
  addingStop: true,
  position: { lat: 12.97, lng: 77.59 },
  onApplyResult: vi.fn(),
  onApplyCandidate: vi.fn(),
};

describe("RouteSearchResults", () => {
  it("applies a tapped result", () => {
    const onApplyResult = vi.fn();
    render(<RouteSearchResults {...base} onApplyResult={onApplyResult} />);
    fireEvent.click(screen.getByRole("button", { name: "Use MG Road" }));
    expect(onApplyResult).toHaveBeenCalledOnce();
  });

  it("shows recents when the query is empty", () => {
    render(
      <RouteSearchResults
        {...base}
        query=""
        results={[]}
        recentSearches={[{ lat: 12.9, lng: 77.5, label: "Depot" }]}
      />,
    );
    expect(screen.getByText("Recent")).toBeTruthy();
    expect(screen.getByText("Depot")).toBeTruthy();
  });

  it("shows an error with retry", () => {
    const onRetry = vi.fn();
    render(<RouteSearchResults {...base} results={[]} error="Search failed" onRetry={onRetry} />);
    expect(screen.getByText("Search failed")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry search" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
