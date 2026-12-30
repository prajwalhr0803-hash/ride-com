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
  it("sizes to content (no fixed height that clips the transport row)", () => {
    expect(spotifyMusicCardStyles.card).toBeDefined();
    expect("height" in spotifyMusicCardStyles.card).toBe(false);
    expect("overflow" in spotifyMusicCardStyles.card).toBe(false);
  });

  it("lets text shrink and ellipsize instead of overflowing", () => {
    expect(spotifyMusicCardStyles.textBlock).toMatchObject({ flex: 1, minWidth: 0 });
    expect(spotifyMusicCardStyles.transportButton).toMatchObject({ width: 52, height: 52 });
    expect(spotifyMusicCardStyles.playPauseButton).toMatchObject({ width: 64, height: 64 });
  });
});
