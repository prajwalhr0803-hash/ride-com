/** Spotify music card — compact now-playing strip above the trip sheet.
 *  Mirrors Google Maps' Spotify widget: tap Connect to open the native
 *  Spotify app, then control playback via Android system media key intents.
 *  No Spotify API is called.
 */

import { useEffect, useState } from "react";
import { Animated, Image, Text, TouchableOpacity, View } from "react-native";

import { colors } from "../design/styles";
import { Icon } from "./Icon";
import type { SpotifyMusicCardProps } from "../interfaces/spotify";
import { SPOTIFY_GREEN, spotifyMusicCardStyles } from "./SpotifyMusicCard.styles";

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
  const shouldShowControls = isConnected && !isConnecting;

  return (
    <View style={spotifyMusicCardStyles.container}>
      {isHidden ? null : (
        <Animated.View style={[spotifyMusicCardStyles.card, { height: cardHeight, opacity: anim }]}>
          <View style={spotifyMusicCardStyles.header}>
            <View style={spotifyMusicCardStyles.headerContent}>
              {isConnecting && (
                <View style={spotifyMusicCardStyles.connectingContainer}>
                  <View style={spotifyMusicCardStyles.connectingBar}>
                    <Animated.View
                      style={[
                        spotifyMusicCardStyles.connectingBarFill,
                        { transform: [{ scaleX: progress }] },
                      ]}
                    />
                  </View>
                  <Text style={spotifyMusicCardStyles.connectingText}>Connecting…</Text>
                </View>
              )}
              {isNotInstalled && <Text style={spotifyMusicCardStyles.stateText}>Spotify is needed for music</Text>}
              {isError && errorMessage && <Text style={spotifyMusicCardStyles.stateText}>{errorMessage}</Text>}
              {isConnected && !hasTrack && <Text style={spotifyMusicCardStyles.stateText}>Connected to Spotify</Text>}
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
                    <Text style={spotifyMusicCardStyles.trackName}>{track?.name}</Text>
                    <Text style={spotifyMusicCardStyles.trackArtist}>{track?.artist}</Text>
                  </View>
                </View>
              )}
            </View>

            <View style={spotifyMusicCardStyles.headerActions}>
              {isNotInstalled && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Open Spotify store"
                  onPress={onOpenStore}
                  style={spotifyMusicCardStyles.stateButton}
                >
                  <Text style={spotifyMusicCardStyles.stateButtonText}>Store</Text>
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
              {!isConnected && !isConnecting && !isNotInstalled && !isError && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Connect Spotify"
                  onPress={onConnect}
                  style={spotifyMusicCardStyles.connectButton}
                >
                  <Text style={spotifyMusicCardStyles.connectButtonText}>Connect</Text>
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

          {shouldShowControls && !navigationActive && (
            <View style={spotifyMusicCardStyles.controlsRow}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Previous track"
                accessibilityState={{ disabled: !canSkipPrevious }}
                onPress={onMediaPrevious}
                disabled={!canSkipPrevious}
                style={[spotifyMusicCardStyles.controlButton, !canSkipPrevious && spotifyMusicCardStyles.controlButtonDisabled]}
              >
                <Icon
                  name="SkipPrevious"
                  size={20}
                  color={!canSkipPrevious ? colors.mutedForeground : colors.foreground}
                />
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={isPaused ? "Play" : "Pause"}
                onPress={onMediaPlayPause}
                style={spotifyMusicCardStyles.playPauseButton}
              >
                <Icon name={isPaused ? "Play" : "Pause"} size={24} color={SPOTIFY_GREEN} />
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Next track"
                accessibilityState={{ disabled: !canSkipNext }}
                onPress={onMediaNext}
                disabled={!canSkipNext}
                style={[spotifyMusicCardStyles.controlButton, !canSkipNext && spotifyMusicCardStyles.controlButtonDisabled]}
              >
                <Icon
                  name="SkipNext"
                  size={20}
                  color={!canSkipNext ? colors.mutedForeground : colors.foreground}
                />
              </TouchableOpacity>
            </View>
          )}

          {isCompact && navigationActive && isConnected && hasTrack && (
            <View style={spotifyMusicCardStyles.navControlsRow}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={isPaused ? "Play" : "Pause"}
                onPress={onMediaPlayPause}
                style={spotifyMusicCardStyles.navPlayPauseButton}
              >
                <Icon name={isPaused ? "Play" : "Pause"} size={20} color={SPOTIFY_GREEN} />
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

export default SpotifyMusicCard;
