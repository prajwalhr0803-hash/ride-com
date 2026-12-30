import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const media = vi.hoisted(() => ({
  getNowPlaying: vi.fn(),
  dispatchMediaTransport: vi.fn(),
  isNotificationListenerEnabled: vi.fn(),
  isSpotifyInstalled: vi.fn(),
  openNotificationListenerSettings: vi.fn(),
  mediaPlayPause: vi.fn(async () => undefined),
  mediaNext: vi.fn(async () => undefined),
  mediaPrevious: vi.fn(async () => undefined),
}));

vi.mock("../utils/mediaSession", () => ({
  getNowPlaying: media.getNowPlaying,
  dispatchMediaTransport: media.dispatchMediaTransport,
  isNotificationListenerEnabled: media.isNotificationListenerEnabled,
  isSpotifyInstalled: media.isSpotifyInstalled,
  openNotificationListenerSettings: media.openNotificationListenerSettings,
}));
vi.mock("../utils/mediaControls", () => ({
  mediaPlayPause: media.mediaPlayPause,
  mediaNext: media.mediaNext,
  mediaPrevious: media.mediaPrevious,
}));
vi.mock("expo-linking", () => ({ openURL: vi.fn(async () => undefined) }));

import { useSpotifyPlayer } from "./useSpotifyPlayer";

beforeEach(() => {
  vi.clearAllMocks();
  media.isSpotifyInstalled.mockResolvedValue(true);
  media.isNotificationListenerEnabled.mockReturnValue(false);
  media.getNowPlaying.mockResolvedValue(null);
  media.dispatchMediaTransport.mockResolvedValue(true);
});
afterEach(cleanup);

describe("useSpotifyPlayer", () => {
  it("connects in-app without opening Spotify when installed", async () => {
    const { result } = renderHook(() => useSpotifyPlayer());
    await act(async () => { await result.current.connect(); });
    expect(result.current.connectionState).toBe("connected");
    expect(media.isSpotifyInstalled).toHaveBeenCalled();
  });

  it("reports not_installed when Spotify is missing", async () => {
    media.isSpotifyInstalled.mockResolvedValue(false);
    const { result } = renderHook(() => useSpotifyPlayer());
    await act(async () => { await result.current.connect(); });
    expect(result.current.connectionState).toBe("not_installed");
    expect(result.current.errorMessage).toContain("isn't installed");
  });

  it("maps native now-playing into player state", async () => {
    media.getNowPlaying.mockResolvedValue({
      title: "Song A", artist: "Artist B", album: "Album", durationMs: 200_000,
      isPlaying: true, canSkipNext: true, canSkipPrevious: false,
      packageName: "com.spotify.music",
    });
    const { result } = renderHook(() => useSpotifyPlayer());
    await act(async () => { await result.current.connect(); });
    await waitFor(() => expect(result.current.playerState?.track?.name).toBe("Song A"));
    expect(result.current.playerState).toMatchObject({
      isPaused: false,
      track: { artist: "Artist B" },
      playbackRestrictions: { canSkipNext: true, canSkipPrevious: false },
    });
  });

  it("dispatches transport natively and falls back to intents when unavailable", async () => {
    const { result } = renderHook(() => useSpotifyPlayer());
    await act(async () => { await result.current.connect(); });
    await act(async () => { result.current.next(); });
    expect(media.dispatchMediaTransport).toHaveBeenCalledWith("next");
    expect(media.mediaNext).not.toHaveBeenCalled();

    media.dispatchMediaTransport.mockResolvedValue(false);
    await act(async () => { result.current.previous(); });
    expect(media.mediaPrevious).toHaveBeenCalledOnce();
  });

  it("opens notification-access settings for track info", async () => {
    const { result } = renderHook(() => useSpotifyPlayer());
    act(() => result.current.showTrackInfoAccess());
    expect(media.openNotificationListenerSettings).toHaveBeenCalledOnce();
  });
});
