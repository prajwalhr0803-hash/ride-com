import { beforeEach, describe, expect, it, vi } from "vitest";

const nativeMock = {
  getNowPlaying: vi.fn(),
  dispatchTransport: vi.fn(),
  isSpotifyInstalled: vi.fn(),
  isNotificationListenerEnabled: vi.fn(),
  openNotificationListenerSettings: vi.fn(),
};

vi.mock("expo-modules-core", () => ({
  requireNativeModule: vi.fn(() => nativeMock),
}));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

async function load() {
  return import("./mediaSession");
}

describe("mediaSession", () => {
  it("reports availability and forwards now-playing reads", async () => {
    nativeMock.getNowPlaying.mockResolvedValue({
      title: "Song", artist: "Artist", album: "Album", durationMs: 1000,
      isPlaying: true, canSkipNext: true, canSkipPrevious: false,
      packageName: "com.spotify.music",
    });
    const mod = await load();
    await expect(mod.isMediaSessionAvailable()).resolves.toBe(true);
    await expect(mod.getNowPlaying()).resolves.toMatchObject({ title: "Song", isPlaying: true });
    expect(nativeMock.getNowPlaying).toHaveBeenCalledOnce();
  });

  it("dispatches transport actions to the native module", async () => {
    nativeMock.dispatchTransport.mockResolvedValue(true);
    const mod = await load();
    await expect(mod.dispatchMediaTransport("next")).resolves.toBe(true);
    expect(nativeMock.dispatchTransport).toHaveBeenCalledWith("next");
  });

  it("degrades safely when native reads throw", async () => {
    nativeMock.getNowPlaying.mockRejectedValue(new Error("denied"));
    nativeMock.dispatchTransport.mockRejectedValue(new Error("denied"));
    nativeMock.isSpotifyInstalled.mockRejectedValue(new Error("denied"));
    const mod = await load();
    await expect(mod.getNowPlaying()).resolves.toBeNull();
    await expect(mod.dispatchMediaTransport("playPause")).resolves.toBe(false);
    await expect(mod.isSpotifyInstalled()).resolves.toBe(true);
  });

  it("forwards listener settings helpers", async () => {
    nativeMock.isNotificationListenerEnabled.mockReturnValue(true);
    nativeMock.openNotificationListenerSettings.mockResolvedValue(undefined);
    const mod = await load();
    await expect(mod.isNotificationListenerEnabled()).resolves.toBe(true);
    await mod.openNotificationListenerSettings();
    expect(nativeMock.openNotificationListenerSettings).toHaveBeenCalledOnce();
  });
});
