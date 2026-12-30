import { describe, expect, it, vi } from "vitest";

vi.mock("react-native", () => ({
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
    absoluteFillObject: {},
  },
}));
import { spotifyMusicCardStyles } from "./SpotifyMusicCard.styles";

describe("SpotifyMusicCard styles", () => {
  it("defines all expected style keys", () => {
    expect(spotifyMusicCardStyles).toBeDefined();
    expect(spotifyMusicCardStyles.container).toBeDefined();
    expect(spotifyMusicCardStyles.card).toBeDefined();
    expect(spotifyMusicCardStyles.controlsRow).toBeDefined();
    expect(spotifyMusicCardStyles.playPauseButton).toBeDefined();
    expect(spotifyMusicCardStyles.navPlayPauseButton).toBeDefined();
  });
});
