import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const { createPackMock, queued } = vi.hoisted(() => {
  // Deterministic token-absent shell regardless of the developer's real .env.
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = "";
  return {
    createPackMock: vi.fn(async () => undefined),
    queued: [] as unknown[],
  };
});

vi.mock("./src/utils/offlineStore", () => ({
  QueueStore: class {
    init() {}
    enqueue(point: unknown) {
      queued.push(point);
    }
    count() {
      return queued.length;
    }
  },
}));

vi.mock("./src/location/expoLocationProvider", () => ({
  expoLocationProvider: {
    requestForegroundPermissionsAsync: vi.fn(async () => ({
      status: "granted",
    })),
    watchPositionAsync: vi.fn(
      async (
        _options: unknown,
        callback: (fix: {
          coords: {
            latitude: number;
            longitude: number;
            speed: number;
            heading: number;
            accuracy: number;
          };
          timestamp: number;
        }) => void,
      ) => {
        callback({
          coords: {
            latitude: 12.9716,
            longitude: 77.5946,
            speed: 10,
            heading: 90,
            accuracy: 5,
          },
          timestamp: 1000,
        });
        return { subscription: { remove: vi.fn() } };
      },
    ),
  },
}));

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

  it("start tracking shows the latest fix and queued count", async () => {
    queued.length = 0;
    render(<App />);
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix: 12\.97160, 77\.59460/)).toBeTruthy();
    expect(screen.getByText(/1 position\(s\) queued/)).toBeTruthy();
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
