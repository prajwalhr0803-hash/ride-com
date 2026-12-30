import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendIntentMock, openURLMock } = vi.hoisted(() => ({
  sendIntentMock: vi.fn(),
  openURLMock: vi.fn(),
}));

vi.mock("expo-linking", () => ({
  sendIntent: sendIntentMock,
  openURL: openURLMock,
}));
vi.mock("react-native", () => ({ Platform: { OS: "android" } }));

import {
  mediaPlayPause,
  mediaNext,
  mediaPrevious,
  openSpotifyJamLink,
} from "./mediaControls";

describe("mediaControls", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendIntentMock.mockReset();
    openURLMock.mockReset();
  });

  it("broadcasts a play/pause media intent on android", async () => {
    await mediaPlayPause();
    expect(sendIntentMock).toHaveBeenCalledWith(
      "android.media.action.MEDIA_PLAY_PAUSE",
    );
  });

  it("broadcasts a next track media intent on android", async () => {
    await mediaNext();
    expect(sendIntentMock).toHaveBeenCalledWith(
      "android.media.action.MEDIA_NEXT",
    );
  });

  it("broadcasts a previous track media intent on android", async () => {
    await mediaPrevious();
    expect(sendIntentMock).toHaveBeenCalledWith(
      "android.media.action.MEDIA_PREVIOUS",
    );
  });

  it("opens a native spotify jam link without calling any api", async () => {
    await openSpotifyJamLink("https://open.spotify.com/jam/abc123");
    expect(openURLMock).toHaveBeenCalledWith("https://open.spotify.com/jam/abc123");
  });
});
