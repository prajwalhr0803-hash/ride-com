import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);

const queued: unknown[] = [];

vi.mock("expo-sqlite", () => ({
  openDatabaseSync: vi.fn(() => ({
    execSync: vi.fn(),
    closeSync: vi.fn(),
    getAllSync: vi.fn(() => []),
    runSync: vi.fn(),
  })),
}));

vi.mock("./src/api/apiClient", () => ({
  ApiClient: class {
    async loginGoogle() {
      return {
        accessToken: "tok",
        user: { id: "user-1", name: "Asha" },
      };
    }
    async createRide() {
      return { id: "ride-1" };
    }
    async joinRide() {
      return {};
    }
    async syncPoints() {
      return { stored: queued.length, skipped: 0 };
    }
    async triggerPullover() {
      return { eventId: "evt-1" };
    }
    async triggerSos() {
      return { eventId: "evt-2" };
    }
  },
}));

vi.mock("./src/auth/useGoogleIdToken", () => ({
  useGoogleIdToken: (onIdToken: (idToken: string) => void) => ({
    ready: true,
    promptAsync: async () => onIdToken("google-id-token"),
  }),
}));

vi.mock("./src/utils/offlineStore", () => ({
  QueueStore: class {
    init() {}
    enqueue(point: unknown) {
      queued.push(point);
    }
    count() {
      return queued.length;
    }
    all() {
      return [...queued];
    }
    takeBatch(limit = 100) {
      const batch = queued.splice(0, limit);
      return { batch, remaining: queued.length };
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
  StyleSheet: { create: (styles: unknown) => styles },
}));

vi.mock("expo-status-bar", () => ({ StatusBar: () => null }));

vi.mock("@rnmapbox/maps", () => ({
  default: {
    setAccessToken: vi.fn(),
    StyleURL: { Street: "mapbox://styles/mapbox/streets-v12" },
    offlineManager: { createPack: vi.fn() },
    MapView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));

import App from "./App";

async function renderToRideShell() {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
  fireEvent.change(
    await screen.findByPlaceholderText("e.g. ABCD-1234"),
    { target: { value: "ABC123" } },
  );
  fireEvent.click(screen.getByText("Create ride"));
  expect(await screen.findByText("Start tracking")).toBeTruthy();
}

describe("App", () => {
  it("shows the login screen before anything else", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeTruthy();
    expect(screen.queryByText("Start tracking")).toBeNull();
  });

  it("start tracking shows the latest fix", async () => {
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix: 12\.97160, 77\.59460/)).toBeTruthy();
  });

  it("pullover sends the latest fix to the ride", async () => {
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix/)).toBeTruthy();
    fireEvent.click(screen.getByText("Pull over"));
    expect(await screen.findByText(/Pullover sent/)).toBeTruthy();
  });

  it("sos sends after the cancel countdown elapses", async () => {
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix/)).toBeTruthy();
    vi.useFakeTimers();
    fireEvent.click(screen.getByText("SOS"));
    await vi.advanceTimersByTimeAsync(5000);
    expect(screen.getByText(/SOS sent/)).toBeTruthy();
    vi.useRealTimers();
  });

  it("offline button reports unavailable without a token instead of crashing", async () => {
    await renderToRideShell();
    fireEvent.click(screen.getByText("Download offline"));
    expect(
      await screen.findByText(/Offline download unavailable/),
    ).toBeTruthy();
  });
});
