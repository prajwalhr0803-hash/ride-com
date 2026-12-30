/** Spotify music card — one auto-height row above the bottom edge, like
 *  Google Maps' mini player: artwork, track text (shrinks + ellipsizes,
 *  never clips), transport, hide. Connect enables in-app control via the
 *  media-session module; the user never switches to the Spotify app. */

import { useEffect, useState } from "react";
import { Animated, Image, Pressable, Text, View } from "react-native";

import { colors } from "../design/styles";
import { Icon } from "./Icon";
import type { SpotifyMusicCardProps } from "../interfaces/spotify";
import { ON_SPOTIFY_GREEN, spotifyMusicCardStyles as styles } from "./SpotifyMusicCard.styles";

export function SpotifyMusicCard({
  navigationActive,
  isHidden,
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

  const track = playerState?.track;
  const hasTrack = track != null;
  const isCompact = navigationActive || compact;
  const isPaused = playerState?.isPaused ?? true;
  const canSkipNext = playerState?.playbackRestrictions?.canSkipNext ?? true;
  const canSkipPrevious = playerState?.playbackRestrictions?.canSkipPrevious ?? true;

  const transportButton = (
    label: string,
    icon: "SkipPrevious" | "SkipNext",
    onPress?: () => void,
    disabled = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.transportButton,
        disabled && styles.transportButtonDisabled,
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} size={24} color={disabled ? colors.mutedForeground : colors.foreground} />
    </Pressable>
  );

  const transport = (
    <View style={styles.transport}>
      {!isCompact && transportButton("Previous track", "SkipPrevious", onMediaPrevious, !canSkipPrevious)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPaused ? "Play" : "Pause"}
        onPress={onMediaPlayPause}
        style={({ pressed }) => [styles.playPauseButton, pressed && styles.pressed]}
      >
        <Icon name={isPaused ? "Play" : "Pause"} size={28} color={ON_SPOTIFY_GREEN} />
      </Pressable>
      {transportButton("Next track", "SkipNext", onMediaNext, !canSkipNext)}
    </View>
  );

  if (isHidden) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.card, { opacity: anim }]}>
        <View style={styles.row}>
          {isIdle && (
            <>
              <View style={styles.spotifyBadge}>
                <Icon name="Spotify" size={24} color={ON_SPOTIFY_GREEN} />
              </View>
              <View style={styles.textBlock}>
                <Text style={styles.stateTitle} numberOfLines={1} ellipsizeMode="tail">Spotify</Text>
                <Text style={styles.stateSub} numberOfLines={1} ellipsizeMode="tail">
                  Control playback here — no app-switching
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Connect Spotify"
                onPress={onConnect}
                style={({ pressed }) => [styles.connectButton, pressed && styles.pressed]}
              >
                <Text style={styles.connectButtonText}>Connect</Text>
              </Pressable>
            </>
          )}

          {isConnecting && (
            <>
              <View style={styles.spotifyBadge}>
                <Icon name="Spotify" size={24} color={ON_SPOTIFY_GREEN} />
              </View>
              <View style={styles.textBlock}>
                <Text style={styles.stateTitle} numberOfLines={1} ellipsizeMode="tail">Connecting to Spotify…</Text>
                <View style={styles.connectingBar}>
                  <Animated.View
                    style={[styles.connectingBarFill, { transform: [{ scaleX: progress }] }]}
                  />
                </View>
              </View>
              <View style={[styles.connectButton, styles.connectButtonDisabled]}>
                <Text style={styles.connectButtonText}>Connecting…</Text>
              </View>
            </>
          )}

          {isNotInstalled && (
            <>
              <View style={styles.textBlock}>
                <Text style={styles.stateTitle} numberOfLines={2}>Spotify isn't installed</Text>
                <Text style={styles.stateSub} numberOfLines={2}>
                  Install Spotify to control music during the ride.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open Spotify store"
                onPress={onOpenStore}
                style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
              >
                <Text style={styles.outlineButtonText}>Get Spotify</Text>
              </Pressable>
            </>
          )}

          {isError && (
            <>
              <View style={styles.textBlock}>
                <Text style={styles.stateTitle} numberOfLines={1} ellipsizeMode="tail">Couldn't connect to Spotify</Text>
                <Text style={styles.stateSub} numberOfLines={2}>
                  {errorMessage || "Check Spotify is signed in, then try again."}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry"
                onPress={onRetry}
                style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}
              >
                <Text style={styles.outlineButtonText}>Retry</Text>
              </Pressable>
            </>
          )}

          {isConnected && hasTrack && (
            <>
              {track.imageUri ? (
                <Image source={{ uri: track.imageUri }} style={styles.artwork} />
              ) : (
                <View style={styles.artworkPlaceholder}>
                  <Icon name="MusicNote" size={24} color={ON_SPOTIFY_GREEN} />
                </View>
              )}
              <View style={styles.textBlock}>
                <Text style={styles.trackName} numberOfLines={1} ellipsizeMode="tail">{track.name}</Text>
                <Text style={styles.trackArtist} numberOfLines={1} ellipsizeMode="tail">{track.artist}</Text>
              </View>
              {transport}
            </>
          )}

          {isConnected && !hasTrack && (
            <>
              <View style={styles.spotifyBadge}>
                <Icon name="Spotify" size={24} color={ON_SPOTIFY_GREEN} />
              </View>
              <View style={styles.textBlock}>
                <Text style={styles.stateTitle} numberOfLines={1} ellipsizeMode="tail">Connected to Spotify</Text>
                <Text style={styles.stateSub} numberOfLines={1} ellipsizeMode="tail">
                  {trackInfoAccessGranted
                    ? "Nothing playing right now"
                    : "Controls work — allow access for track names"}
                </Text>
              </View>
              {!trackInfoAccessGranted && onShowTrackInfoAccess && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Show track names"
                  onPress={onShowTrackInfoAccess}
                  style={({ pressed }) => [styles.trackInfoButton, pressed && styles.pressed]}
                >
                  <Text style={styles.trackInfoButtonText}>Show track names</Text>
                </Pressable>
              )}
              {transport}
            </>
          )}

        </View>
      </Animated.View>
    </View>
  );
}

export default SpotifyMusicCard;
