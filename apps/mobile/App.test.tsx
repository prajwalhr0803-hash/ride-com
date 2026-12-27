import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const { createPackMock } = vi.hoisted(() => {
  // Deterministic token-absent shell regardless of the developer's real .env.
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = "";
  return { createPackMock: vi.fn(async () => undefined) };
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

vi.mock("expo-status-bar", () => ({ StatusBar: () => null }));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: vi.fn(),
    StyleURL: { Street: "mapbox://styles/mapbox/streets-v12" },
    offlineManager: { createPack: createPackMock },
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

  it("offline button reports unavailable without a token instead of crashing", async () => {
    render(<App />);
    fireEvent.click(screen.getByText("Download offline area"));
    expect(
      await screen.findByText(/Offline download unavailable/),
    ).toBeTruthy();
    expect(createPackMock).not.toHaveBeenCalled();
  });
});
