import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("expo-status-bar", () => ({ StatusBar: () => null }));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: vi.fn(),
    MapView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));

import App from "./App";

describe("App", () => {
  it("renders title, map fallback and empty-queue status", () => {
    render(<App />);
    expect(screen.getByText("RideCom")).toBeTruthy();
    expect(screen.getByText(/No queued positions/)).toBeTruthy();
  });
});
