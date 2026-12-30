import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => vi.stubEnv("EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN", "pk.test"));
const { shouldFailPullover } = vi.hoisted(() => ({ shouldFailPullover: { value: false } }));
const { createPackMock } = vi.hoisted(() => ({ createPackMock: vi.fn().mockImplementation(async () => { throw new Error("no token"); }) }));
afterEach(() => { cleanup(); vi.unstubAllEnvs(); shouldFailPullover.value = false; });
const queued: unknown[] = [];
const gpsFix = {
  coords: {
    latitude: 12.9716,
    longitude: 77.5946,
    speed: 10,
    heading: 90,
    accuracy: 5,
  },
  timestamp: 1000,
};
vi.mock("expo-sqlite", () => ({
  openDatabaseSync: vi.fn(() => ({
    execSync: vi.fn(), closeSync: vi.fn(), getAllSync: vi.fn(() => []), runSync: vi.fn(),
  })),
}));
vi.mock("socket.io-client", () => ({
  io: vi.fn(() => ({ disconnect: vi.fn(), emit: vi.fn(), on: vi.fn() })),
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
      if (shouldFailPullover.value) throw new Error("network down");
      return { eventId: "evt-1" };
    }
    async triggerSos() {
      return { eventId: "evt-2" };
    }
  },
}));
vi.mock("./src/auth/useGoogleIdToken", () => ({
  useGoogleIdToken: (onIdToken: (idToken: string) => void) => ({
    ready: true, promptAsync: async () => onIdToken("google-id-token"),
  }),
}));
vi.mock("expo-linking", () => ({
  Linking: {
    sendIntent: vi.fn(),
    openURL: vi.fn(),
  },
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
    requestForegroundPermissionsAsync: vi.fn(async () => ({ status: "granted" })),
    getCurrentPositionAsync: vi.fn(async () => gpsFix),
    watchPositionAsync: vi.fn(async (_options: unknown, callback: (fix: typeof gpsFix) => void) => {
      callback(gpsFix);
      return { subscription: { remove: vi.fn() } };
    }),
  },
}));
vi.mock("react-native", () => ({
  ScrollView: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Pressable: ({
    children,
    onPress,
    accessibilityLabel,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
  }) => (
    <button aria-label={accessibilityLabel} onClick={() => onPress?.()}>
      {children}
    </button>
  ),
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
    accessibilityLabel,
    accessibilityRole,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    accessibilityRole?: string;
  }) => (
    <button aria-label={accessibilityLabel} role={accessibilityRole} onClick={() => void onPress?.()}>
      {children}
    </button>
  ),
  Animated: { View: ({ children }: { children?: ReactNode }) => <div>{children}</div>, Value: class { constructor(public value: number) {} }, timing: vi.fn(() => ({ start: vi.fn() })) },
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {}, absoluteFillObject: {} },
}));
vi.mock("expo-status-bar", () => ({
  StatusBar: () => <span data-testid="status-bar" />,
}));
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
vi.mock("@rnmapbox/navigation", () => ({
  default: {
    setAccessToken: vi.fn(),
    requestRoutes: vi.fn(),
    startActiveGuidance: vi.fn(),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    setCameraState: vi.fn(),
    addCameraStateListener: vi.fn(() => ({ remove: vi.fn() })),
    addRouteProgressListener: vi.fn(() => ({ remove: vi.fn() })),
    addOffRouteListener: vi.fn(() => ({ remove: vi.fn() })),
    addArriveListener: vi.fn(() => ({ remove: vi.fn() })),
  },
  NAVIGATION_MAP_VIEW_IMPL: "navigation",
  NavigationViewport: () => null,
}));
vi.mock("@expo/ui", () => ({
  Host: ({ children }: { children?: ReactNode }) => <>{children}</>,
  BottomSheet: ({
    children,
    isPresented,
  }: {
    children?: ReactNode;
    isPresented: boolean;
  }) => (isPresented ? <div>{children}</div> : null),
}));
vi.mock("react-native-safe-area-context", () => ({
  SafeAreaProvider: ({ children }: { children?: ReactNode }) => <>{children}</>,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
vi.mock("./src/components/Icon", () => ({
  Icon: ({ name }: { name: string }) => <span>{name}</span>,
}));
vi.mock("./src/maps/offlinePacks", () => ({
  downloadCorridorPack: createPackMock,
}));
import App from "./App";
async function renderToRideShell() {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
  fireEvent.change(
    await screen.findByPlaceholderText("e.g. HIGHLAND-24"),
    { target: { value: "ABC123" } },
  );
  fireEvent.click(screen.getByText("Create a ride"));
  expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
}
describe("App", () => {
  it("shows the login screen before anything else", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeTruthy();
  });
  it("automatically tracks a ride", async () => {
    await renderToRideShell();
    expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
    expect(screen.getByTestId("status-bar")).toBeTruthy();
  });
  it("displays the GPS position once tracking starts", async () => {
    await renderToRideShell();
    expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
    expect(screen.getAllByText("Gps").length).toBeGreaterThan(0);
  });
  it("pullover sends the latest fix to the ride", async () => {
    await renderToRideShell();
    expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
    fireEvent.click(screen.getByText("Pull over"));
    expect(await screen.findByText(/Pullover sent/)).toBeTruthy();
  });

  it("reports a network failure when pullover cannot be sent", async () => {
    shouldFailPullover.value = true;
    await renderToRideShell();
    expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
    fireEvent.click(screen.getByText("Pull over"));
    expect(
      await screen.findByText("Pull-over failed — check your network and retry."),
    ).toBeTruthy();
  });

  it("sos sends immediately on press", async () => {
    await renderToRideShell();
    expect(await screen.findByText(/12\.97160, 77\.59460/)).toBeTruthy();
    fireEvent.click(screen.getByText("SOS"));
    await screen.findByText(/SOS sent/);
  });

  it("bottom action bar is gone, GPS recenter button is present", async () => {
    await renderToRideShell();
    expect(screen.queryByRole("button", { name: "Download offline" })).toBeNull();
    expect(screen.getByRole("button", { name: "Recenter on my location" })).toBeTruthy();
  });
});
