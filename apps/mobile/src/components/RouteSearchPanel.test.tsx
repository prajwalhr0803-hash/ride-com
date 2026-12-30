import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { usePlaceSearchMock } = vi.hoisted(() => ({ usePlaceSearchMock: vi.fn() }));

vi.mock("react-native", () => ({
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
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
vi.mock("../utils/usePlaceSearch", () => ({ usePlaceSearch: usePlaceSearchMock }));
vi.mock("./Icon", () => ({ Icon: () => null }));
vi.mock("./RoutePreview", () => ({ RoutePreview: () => <div>Inline preview</div> }));

import { RouteSearchPanel } from "./RouteSearchPanel";

const results = [
  { label: "MG Road, Bengaluru", coordinate: [77.6, 12.98] as [number, number], placeId: "a.1", placeTypes: ["address"] },
  { label: "Cafe Coffee Day, MG Road", coordinate: [77.61, 12.99] as [number, number], placeId: "poi.2", placeTypes: ["poi"] },
];

beforeEach(() => {
  usePlaceSearchMock.mockReset().mockReturnValue({
    results, loading: false, complete: true, error: "", retry: vi.fn(),
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderPanel(overrides: Partial<Parameters<typeof RouteSearchPanel>[0]> = {}) {
  return render(
    <RouteSearchPanel
      accessToken="pk.test"
      position={{ lat: 12.97, lng: 77.59 }}
      stops={[]}
      previewStops={[]}
      orderMode="fastest"
      onOrderModeChange={vi.fn()}
      recentSearches={[]}
      destinationLabel={null}
      onAddStopCandidate={vi.fn()}
      onDestinationSelect={vi.fn()}
      onClearDestination={vi.fn()}
      onDropPinRequest={vi.fn()}
      onMoveStop={vi.fn()}
      onUpdateStop={vi.fn()}
      onDeleteStop={vi.fn()}
      onStartNavigation={vi.fn()}
      {...overrides}
    />,
  );
}

describe("RouteSearchPanel", () => {
  it("collapsed pill expands to Your location / Add stop / Destination rows", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    expect(screen.getByText("Your location")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add stop" })).toBeTruthy();
    expect(screen.getByText("Destination")).toBeTruthy();
  });

  it("shows every search result (no tab filtering) and applies destination picks", () => {
    const onDestinationSelect = vi.fn();
    renderPanel({ onDestinationSelect });
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    fireEvent.change(screen.getByLabelText("Route search"), { target: { value: "MG Road" } });
    expect(screen.getByText("MG Road, Bengaluru")).toBeTruthy();
    expect(screen.getByText("Cafe Coffee Day, MG Road")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Use MG Road, Bengaluru" }));
    expect(onDestinationSelect).toHaveBeenCalledWith([77.6, 12.98], "MG Road, Bengaluru");
  });

  it("adds stops inline via the Add stop field and stays open for more", () => {
    const onAddStopCandidate = vi.fn();
    renderPanel({ onAddStopCandidate });
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    fireEvent.click(screen.getByRole("button", { name: "Add stop" }));
    fireEvent.change(screen.getByLabelText("Route search"), { target: { value: "Cafe" } });
    fireEvent.click(screen.getByRole("button", { name: "Use Cafe Coffee Day, MG Road" }));
    expect(onAddStopCandidate).toHaveBeenCalledWith({
      lat: 12.99, lng: 77.61, label: "Cafe Coffee Day, MG Road", placeId: "poi.2",
    });
    expect(screen.getByText("Your location")).toBeTruthy();
  });

  it("marks already-added places as Added and blocks re-adding", () => {
    renderPanel({
      stops: [{
        id: "s1", type: "custom", lat: 12.98, lng: 77.6, label: "MG Road, Bengaluru",
        order: 0, priority: "normal", status: "pending", placeId: "a.1",
      }],
    });
    fireEvent.click(screen.getByRole("button", { name: /stop/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add stop" }));
    fireEvent.change(screen.getByLabelText("Route search"), { target: { value: "MG Road" } });
    const added = screen.getByRole("button", { name: "Added MG Road, Bengaluru" }) as HTMLButtonElement;
    expect(added.disabled).toBe(true);
    expect(screen.getByText("Already in route")).toBeTruthy();
  });

  it("force-collapses when collapseKey bumps (navigation started)", () => {
    const { rerender } = renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    expect(screen.getByText("Your location")).toBeTruthy();
    rerender(
      <RouteSearchPanel
        accessToken="pk.test"
        position={{ lat: 12.97, lng: 77.59 }}
        stops={[]}
        previewStops={[]}
        orderMode="fastest"
        onOrderModeChange={vi.fn()}
        recentSearches={[]}
        destinationLabel={null}
        onAddStopCandidate={vi.fn()}
        onDestinationSelect={vi.fn()}
        onClearDestination={vi.fn()}
        onDropPinRequest={vi.fn()}
        onMoveStop={vi.fn()}
        onUpdateStop={vi.fn()}
        onDeleteStop={vi.fn()}
        onStartNavigation={vi.fn()}
        collapseKey={1}
      />,
    );
    expect(screen.queryByText("Your location")).toBeNull();
    expect(screen.getByRole("button", { name: "Search stops or address" })).toBeTruthy();
  });

  it("offers drop-a-pin in add mode and clears a chosen destination", () => {
    const onDropPinRequest = vi.fn();
    const onClearDestination = vi.fn();
    renderPanel({ onDropPinRequest, onClearDestination, destinationLabel: "Airport" });
    fireEvent.click(screen.getByRole("button", { name: "Search stops or address" }));
    expect(screen.getByText("Airport")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear destination" }));
    expect(onClearDestination).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Add stop" }));
    fireEvent.click(screen.getByRole("button", { name: "Drop a pin on the map" }));
    expect(onDropPinRequest).toHaveBeenCalledOnce();
  });
});
