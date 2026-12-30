import { StyleSheet } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";

export const SPOTIFY_GREEN = "#1DB954";
/** Dark glyph/text color on Spotify green — white on #1DB954 fails contrast. */
export const ON_SPOTIFY_GREEN = "#191414";

export const spotifyMusicCardStyles = StyleSheet.create({
  container: { left: spacing[3], right: spacing[3], zIndex: 40, width: "100%" },
  // Auto height: sizes to content, never clips. Outer radius 20 = artwork 8 + padding 12 (concentric).
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: spacing[3],
    boxShadow: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
    marginBottom: spacing[2],
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  // minWidth 0 lets the text block shrink and ellipsize instead of overflowing the row.
  textBlock: { flex: 1, minWidth: 0, gap: 2 },
  stateTitle: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "700" },
  stateSub: { color: colors.mutedForeground, fontSize: fontSizes.xs },
  trackName: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "600" },
  trackArtist: { color: colors.mutedForeground, fontSize: fontSizes.xs },
  artwork: {
    width: 44, height: 44, borderRadius: 8,
    borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.1)",
  },
  artworkPlaceholder: {
    width: 44, height: 44, borderRadius: 8,
    backgroundColor: SPOTIFY_GREEN,
    borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.1)",
    alignItems: "center", justifyContent: "center",
  },
  spotifyBadge: {
    width: 44, height: 44, borderRadius: 8,
    backgroundColor: SPOTIFY_GREEN,
    borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.1)",
    alignItems: "center", justifyContent: "center",
  },
  transport: { flexDirection: "row", alignItems: "center", gap: spacing[1] },
  transportButton: {
    width: 52, height: 52, borderRadius: radii.full,
    alignItems: "center", justifyContent: "center",
  },
  transportButtonDisabled: { opacity: 0.4 },
  playPauseButton: {
    width: 64, height: 64, borderRadius: radii.full,
    backgroundColor: SPOTIFY_GREEN,
    alignItems: "center", justifyContent: "center",
  },
  connectButton: {
    backgroundColor: SPOTIFY_GREEN,
    borderRadius: radii.full,
    paddingHorizontal: spacing[5],
    minHeight: 44,
    alignItems: "center", justifyContent: "center",
  },
  connectButtonDisabled: { opacity: 0.55 },
  connectButtonText: { color: ON_SPOTIFY_GREEN, fontSize: fontSizes.sm, fontWeight: "700" },
  outlineButton: {
    minHeight: 44,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingHorizontal: spacing[4],
    alignItems: "center", justifyContent: "center",
  },
  outlineButtonText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" },
  trackInfoButton: {
    minHeight: 44,
    paddingHorizontal: spacing[2],
    alignItems: "center", justifyContent: "center",
  },
  trackInfoButtonText: { color: colors.primary, fontSize: fontSizes.xs, fontWeight: "700" },
  connectingBar: {
    height: 4, borderRadius: 2, marginTop: spacing[2],
    backgroundColor: colors.muted, overflow: "hidden",
  },
  connectingBarFill: { height: "100%", backgroundColor: SPOTIFY_GREEN },
  pressed: { transform: [{ scale: 0.96 }] },
});
