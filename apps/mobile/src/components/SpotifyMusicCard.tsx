/** Spotify music card — compact now-playing strip above the trip sheet.
 *  Like Google Maps' widget: Connect enables in-app playback control
 *  (media-session transport + now-playing reads); the user never has to
 *  switch to the Spotify app to pause or skip. No Spotify API is called.
 */

import { useEffect, useState } from "react";
import { Animated, Image, Text, TouchableOpacity, View } from "react-native";

import { colors } from "../design/styles";
import { Icon } from "./Icon";
import type { SpotifyMusicCardProps } from "../interfaces/spotify";
import { ON_SPOTIFY_GREEN, spotifyMusicCardStyles } from "./SpotifyMusicCard.styles";

export function SpotifyMusicCard({
  navigationActive,
  isHidden,
  onToggleHidden,
  onConnect,
  onRetry,
  onOpenStore,
  playerState,
  connectionState,
  errorMessage,
  compact = false,
  trackInfoAccessGranted = true,
  onShowTrackInfoAccess,
  onMediaPlayPause,
  onMediaNext,
  onMediaPrevious,
}: SpotifyMusicCardProps) {
  const anim = useState(new Animated.Value(0))[0];
  const progress = useState(new Animated.Value(0))[0];

  const isConnected = connectionState === "connected";
  const isConnecting = connectionState === "connecting";
  const isNotInstalled = connectionState === "not_installed";
  const isError = connectionState === "error" || connectionState === "disconnected";
  const isIdle = !isConnected && !isConnecting && !isNotInstalled && !isError;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (!isConnecting) return;
    const loop = Animated.loop(
      Animated.timing(progress, { toValue: 1, duration: 1200, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [isConnecting]);

  const hasTrack = playerState?.track != null;
  const isCompact = navigationActive || compact;

  const cardHeight = isCompact ? 56 : 96;
  const track = playerState?.track;
  const isPaused = playerState?.isPaused ?? true;
  const canSkipNext = playerState?.playbackRestrictions?.canSkipNext ?? true;
  const canSkipPrevious = playerState?.playbackRestrictions?.canSkipPrevious ?? true;
  const showFullControls = isConnected && !isCompact;
  const showInlineTransport = isConnected && isCompact && hasTrack;

  const transport = (small: boolean) => (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Previous track"
        accessibilityState={{ disabled: !canSkipPrevious }}
        onPress={onMediaPrevious}
        disabled={!canSkipPrevious}
        style={[small ? spotifyMusicCardStyles.controlButtonSmall : spotifyMusicCardStyles.controlButton, !canSkipPrevious && spotifyMusicCardStyles.controlButtonDisabled]}
      >
        <Icon name="SkipPrevious" size={20} color={!canSkipPrevious ? colors.mutedForeground : colors.foreground} />
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isPaused ? "Play" : "Pause"}
        onPress={onMediaPlayPause}
        style={small ? spotifyMusicCardStyles.playPauseButtonSmall : spotifyMusicCardStyles.playPauseButton}
      >
        <Icon name={isPaused ? "Play" : "Pause"} size={small ? 20 : 24} color={ON_SPOTIFY_GREEN} />
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Next track"
        accessibilityState={{ disabled: !canSkipNext }}
        onPress={onMediaNext}
        disabled={!canSkipNext}
        style={[small ? spotifyMusicCardStyles.controlButtonSmall : spotifyMusicCardStyles.controlButton, !canSkipNext && spotifyMusicCardStyles.controlButtonDisabled]}
      >
        <Icon name="SkipNext" size={20} color={!canSkipNext ? colors.mutedForeground : colors.foreground} />
      </TouchableOpacity>
    </>
  );

  return (
    <View style={spotifyMusicCardStyles.container}>
      {isHidden ? null : (
        <Animated.View style={[spotifyMusicCardStyles.card, { height: cardHeight, opacity: anim }]}>
          <View style={spotifyMusicCardStyles.header}>
            <View style={spotifyMusicCardStyles.headerContent}>
              {isConnecting && (
                <View>
                  <Text style={spotifyMusicCardStyles.stateTitle}>Connecting to Spotify…</Text>
                  <View style={spotifyMusicCardStyles.connectingBar}>
                    <Animated.View
                      style={[
                        spotifyMusicCardStyles.connectingBarFill,
                        { transform: [{ scaleX: progress }] },
                      ]}
                    />
                  </View>
                </View>
              )}
              {isIdle && (
                <View style={spotifyMusicCardStyles.nowPlayingRow}>
                  <View style={spotifyMusicCardStyles.spotifyBadge}>
                    <Icon name="Spotify" size={22} color={ON_SPOTIFY_GREEN} />
                  </View>
                  <View style={spotifyMusicCardStyles.trackInfo}>
                    <Text style={spotifyMusicCardStyles.stateTitle}>Spotify</Text>
                    <Text style={spotifyMusicCardStyles.stateSub}>Control playback here — no app-switching</Text>
                  </View>
                </View>
              )}
              {isNotInstalled && (
                <View style={spotifyMusicCardStyles.trackInfo}>
                  <Text style={spotifyMusicCardStyles.stateTitle}>Spotify isn't installed</Text>
                  <Text style={spotifyMusicCardStyles.stateSub}>Install Spotify to control music during the ride.</Text>
                </View>
              )}
              {isError && (
                <View style={spotifyMusicCardStyles.trackInfo}>
                  <Text style={spotifyMusicCardStyles.stateTitle}>Couldn't connect to Spotify</Text>
                  <Text style={spotifyMusicCardStyles.stateSub}>{errorMessage || "Check Spotify is signed in, then try again."}</Text>
                </View>
              )}
              {isConnected && !hasTrack && (
                <View style={spotifyMusicCardStyles.trackInfo}>
                  <Text style={spotifyMusicCardStyles.stateTitle}>Connected to Spotify</Text>
                  <Text style={spotifyMusicCardStyles.stateSub}>
                    {trackInfoAccessGranted ? "Nothing playing right now" : "Playback controls are live"}
                  </Text>
                </View>
              )}
              {isConnected && hasTrack && (
                <View style={spotifyMusicCardStyles.nowPlayingRow}>
                  {track?.imageUri ? (
                    <Image source={{ uri: track.imageUri }} style={spotifyMusicCardStyles.artwork} />
                  ) : (
                    <View style={spotifyMusicCardStyles.artworkPlaceholder}>
                      <Icon name="MusicNote" size={24} color={colors.mutedForeground} />
                    </View>
                  )}
                  <View style={spotifyMusicCardStyles.trackInfo}>
                    <Text style={spotifyMusicCardStyles.trackName} numberOfLines={1}>{track?.name}</Text>
                    <Text style={spotifyMusicCardStyles.trackArtist} numberOfLines={1}>{track?.artist}</Text>
                  </View>
                </View>
              )}
            </View>

            <View style={spotifyMusicCardStyles.headerActions}>
              {showInlineTransport && transport(true)}
              {isNotInstalled && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Open Spotify store"
                  onPress={onOpenStore}
                  style={spotifyMusicCardStyles.stateButton}
                >
                  <Text style={spotifyMusicCardStyles.stateButtonText}>Get Spotify</Text>
                </TouchableOpacity>
              )}
              {isError && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Retry"
                  onPress={onRetry}
                  style={spotifyMusicCardStyles.stateButton}
                >
                  <Text style={spotifyMusicCardStyles.stateButtonText}>Retry</Text>
                </TouchableOpacity>
              )}
              {isConnecting && (
                <View style={[spotifyMusicCardStyles.connectButton, spotifyMusicCardStyles.connectButtonDisabled]}>
                  <Text style={spotifyMusicCardStyles.connectButtonText}>Connecting…</Text>
                </View>
              )}
              {isIdle && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Connect Spotify"
                  onPress={onConnect}
                  style={spotifyMusicCardStyles.connectButton}
                >
                  <Text style={spotifyMusicCardStyles.connectButtonText}>Connect</Text>
                </TouchableOpacity>
              )}
              {isConnected && !hasTrack && !trackInfoAccessGranted && onShowTrackInfoAccess && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Show track names"
                  onPress={onShowTrackInfoAccess}
                  style={spotifyMusicCardStyles.trackInfoButton}
                >
                  <Text style={spotifyMusicCardStyles.trackInfoButtonText}>Show track names</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Hide music card"
                onPress={onToggleHidden}
                style={spotifyMusicCardStyles.closeButton}
              >
                <Icon name="Close" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>

          {showFullControls && (
            <View style={spotifyMusicCardStyles.controlsRow}>{transport(false)}</View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

export default SpotifyMusicCard;
