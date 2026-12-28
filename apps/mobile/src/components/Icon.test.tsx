import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("expo-symbols", () => ({
  SymbolView: ({ name }: { name: string }) => (
    <span data-testid="sf-symbol" data-name={name} />
  ),
}));

vi.mock("@expo/vector-icons", () => ({
  MaterialIcons: ({ name }: { name: string }) => (
    <span data-testid="material-icon" data-name={name} />
  ),
}));

import { Icon } from "./Icon";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("Icon", () => {
  it("uses SF Symbols on iOS", () => {
    vi.stubEnv("EXPO_OS", "ios");
    render(<Icon name="Crosshair" />);
    expect(screen.getByTestId("sf-symbol").getAttribute("data-name")).toBe(
      "location.circle.fill",
    );
    expect(screen.queryByTestId("material-icon")).toBeNull();
  });

  it("uses Material icons on Android", () => {
    vi.stubEnv("EXPO_OS", "android");
    render(<Icon name="Crosshair" />);
    expect(screen.getByTestId("material-icon").getAttribute("data-name")).toBe(
      "my-location",
    );
    expect(screen.queryByTestId("sf-symbol")).toBeNull();
  });
});
