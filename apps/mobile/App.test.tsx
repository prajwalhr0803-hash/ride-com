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
  useGoogleIdToken: (
    _clientId: string,
    onIdToken: (idToken: string) => void,
  ) => ({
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
    offlineManager: { createPack: createPackMock },
    MapView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    Camera: () => null,
    PointAnnotation: () => null,
  },
}));

import App from "./App";

async function renderToRideShell() {
  render(<App />);
  fireEvent.click(screen.getByText("Sign in with Google"));
  fireEvent.change(
    await screen.findByPlaceholderText("New ride join code"),
    { target: { value: "ABC123" } },
  );
  fireEvent.click(screen.getByText("Create ride"));
  expect(await screen.findByText("Start tracking")).toBeTruthy();
}

describe("App", () => {
  it("shows the login screen before anything else", () => {
    render(<App />);
    expect(screen.getByText("Sign in with Google")).toBeTruthy();
    expect(screen.queryByText("Start tracking")).toBeNull();
  });

  it("start tracking shows the latest fix and queued count", async () => {
    queued.length = 0;
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix: 12\.97160, 77\.59460/)).toBeTruthy();
    expect(screen.getByText(/1 position\(s\) queued/)).toBeTruthy();
  });

  it("sync reports the stored count and clears the queue", async () => {
    queued.length = 0;
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix/)).toBeTruthy();
    fireEvent.click(screen.getByText("Sync queued positions"));
    expect(await screen.findByText(/Synced 1 position/)).toBeTruthy();
    expect(screen.getByText(/No queued positions/)).toBeTruthy();
  });

  it("pullover sends the latest fix to the ride", async () => {
    queued.length = 0;
    await renderToRideShell();
    fireEvent.click(screen.getByText("Start tracking"));
    expect(await screen.findByText(/Latest fix/)).toBeTruthy();
    fireEvent.click(screen.getByText("Pull over"));
    expect(await screen.findByText(/Pullover sent/)).toBeTruthy();
  });

  it("sos sends after the cancel countdown elapses", async () => {
    queued.length = 0;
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
    fireEvent.click(screen.getByText("Download offline area"));
    expect(
      await screen.findByText(/Offline download unavailable/),
    ).toBeTruthy();
    expect(createPackMock).not.toHaveBeenCalled();
  });
});
