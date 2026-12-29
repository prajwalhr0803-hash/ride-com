import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

afterEach(cleanup);

vi.mock("react-native", () => ({
  Animated: {
    View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    Value: class {
      constructor(public value: number) {}
    },
    timing: vi.fn(() => ({ start: vi.fn() })),
  },
  Image: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
    absoluteFillObject: {},
  },
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  TouchableOpacity: ({
    children,
    onPress,
    accessibilityLabel,
    accessibilityRole,
    disabled,
  }: {
    children?: ReactNode;
    onPress?: () => void;
    accessibilityLabel?: string;
    accessibilityRole?: string;
    disabled?: boolean;
  }) => (
    <button
      aria-label={accessibilityLabel}
      role={accessibilityRole}
      disabled={disabled}
      onClick={() => void onPress?.()}
      data-testid="touchable"
    >
      {children}
    </button>
  ),
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

vi.mock("./Icon", () => ({
  Icon: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}));

import { SpotifyMusicCard } from "./SpotifyMusicCard";
import type { SpotifyConnectionState, SpotifyPlayerState } from "../interfaces/spotify";

const playerState: SpotifyPlayerState = {
  track: {
    uri: "spotify:track:1",
    name: "Test Track",
    artist: "Test Artist",
    album: "Test Album",
    imageUri: "https://example.com/art.jpg",
    durationMs: 200000,
  },
  isPaused: false,
  playbackPositionMs: 0,
  playbackOptions: { shuffle: false, repeat: "off" },
  playbackRestrictions: { canSkipNext: true, canSkipPrevious: true, canToggleShuffle: true, canToggleRepeat: true },
};

const baseProps = {
  navigationActive: false,
  isHidden: false,
  onToggleHidden: vi.fn(),
  onConnect: vi.fn(),
  onRetry: vi.fn(),
  onOpenSpotify: vi.fn(),
  onOpenStore: vi.fn(),
  onMediaPlayPause: vi.fn(),
  onMediaNext: vi.fn(),
  onMediaPrevious: vi.fn(),
  playerState,
  connectionState: "connected" as SpotifyConnectionState,
  errorMessage: null,
  compact: false,
};

describe("SpotifyMusicCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the now-playing track when connected", () => {
    render(<SpotifyMusicCard {...baseProps} />);
    expect(screen.getByText("Test Track")).toBeTruthy();
    expect(screen.getByText("Test Artist")).toBeTruthy();
  });

  it("calls onMediaPlayPause when play/pause is pressed", () => {
    render(<SpotifyMusicCard {...baseProps} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(baseProps.onMediaPlayPause).toHaveBeenCalledTimes(1);
  });

  it("calls onMediaPrevious when previous track is pressed", () => {
    render(<SpotifyMusicCard {...baseProps} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous track" }));
    expect(baseProps.onMediaPrevious).toHaveBeenCalledTimes(1);
  });

  it("calls onMediaNext when next track is pressed", () => {
    render(<SpotifyMusicCard {...baseProps} />);
    fireEvent.click(screen.getByRole("button", { name: "Next track" }));
    expect(baseProps.onMediaNext).toHaveBeenCalledTimes(1);
  });

  it("does not call media callbacks when disabled", () => {
    const limited = { ...baseProps, playerState: { ...playerState, playbackRestrictions: { ...playerState.playbackRestrictions, canSkipNext: false, canSkipPrevious: false } } };
    render(<SpotifyMusicCard {...limited} />);
    const prev = screen.getByRole("button", { name: "Previous track" }) as HTMLButtonElement;
    const next = screen.getByRole("button", { name: "Next track" }) as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });

  it("hides controls when not connected", () => {
    render(<SpotifyMusicCard {...baseProps} connectionState="not_connected" />);
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  });
});
