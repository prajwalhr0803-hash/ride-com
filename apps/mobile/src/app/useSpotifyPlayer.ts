/** Spotify in-app player state: connect enables in-app controls (no app
 *  switch), now-playing polls the native media-session module, and
 *  transport dispatches media key events to the active session with an
 *  intent fallback when the native module is unavailable. */
import { useCallback, useEffect, useRef, useState } from "react";
import { openURL } from "expo-linking";
import type {
  SpotifyConnectionState,
  SpotifyPlayerState,
} from "../interfaces/spotify";
import {
  dispatchMediaTransport,
  getNowPlaying,
  isNotificationListenerEnabled,
  isSpotifyInstalled,
  openNotificationListenerSettings,
  type MediaTransportAction,
  type NowPlaying,
} from "../utils/mediaSession";
import { mediaNext, mediaPlayPause, mediaPrevious } from "../utils/mediaControls";

const FALLBACKS: Record<MediaTransportAction, () => Promise<void>> = {
  playPause: mediaPlayPause,
  next: mediaNext,
  previous: mediaPrevious,
};

const POLL_MS = 2500;

function toPlayerState(now: NowPlaying): SpotifyPlayerState {
  return {
    track: {
      uri: `spotify:track:${now.packageName}`,
      name: now.title || "Unknown title",
      artist: now.artist || "Unknown artist",
      album: now.album,
      imageUri: null,
      durationMs: now.durationMs,
    },
    isPaused: !now.isPlaying,
    playbackPositionMs: 0,
    playbackOptions: { shuffle: false, repeat: "off" },
    playbackRestrictions: {
      canSkipNext: now.canSkipNext,
      canSkipPrevious: now.canSkipPrevious,
      canToggleShuffle: false,
      canToggleRepeat: false,
    },
  };
}

export function useSpotifyPlayer() {
  const [connectionState, setConnectionState] = useState<SpotifyConnectionState>("not_connected");
  const [playerState, setPlayerState] = useState<SpotifyPlayerState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [trackInfoAccessGranted, setTrackInfoAccessGranted] = useState(false);
  const connectedRef = useRef(false);

  const pollNow = useCallback(async () => {
    const now = await getNowPlaying();
    if (!connectedRef.current) return;
    setTrackInfoAccessGranted(await isNotificationListenerEnabled());
    setPlayerState(now ? toPlayerState(now) : null);
  }, []);

  useEffect(() => {
    if (connectionState !== "connected") return;
    connectedRef.current = true;
    void pollNow();
    const timer = setInterval(() => void pollNow(), POLL_MS);
    return () => {
      connectedRef.current = false;
      clearInterval(timer);
    };
  }, [connectionState, pollNow]);

  const connect = useCallback(async () => {
    setErrorMessage(null);
    setConnectionState("connecting");
    const installed = await isSpotifyInstalled();
    if (!installed) {
      setErrorMessage("Spotify isn't installed on this phone.");
      setConnectionState("not_installed");
      return;
    }
    connectedRef.current = true;
    setTrackInfoAccessGranted(await isNotificationListenerEnabled());
    setConnectionState("connected");
  }, []);

  const dispatch = useCallback(
    async (action: MediaTransportAction) => {
      if (action === "playPause") {
        setPlayerState((prev) => (prev ? { ...prev, isPaused: !prev.isPaused } : prev));
      }
      const handled = await dispatchMediaTransport(action);
      if (!handled) await FALLBACKS[action]();
      if (connectedRef.current) void pollNow();
    },
    [pollNow],
  );

  const showTrackInfoAccess = useCallback(() => {
    void openNotificationListenerSettings();
  }, []);

  const openStore = useCallback(() => {
    void openURL("https://play.google.com/store/apps/details?id=com.spotify.music");
  }, []);

  return {
    connectionState,
    playerState,
    errorMessage,
    trackInfoAccessGranted,
    connect,
    retry: connect,
    showTrackInfoAccess,
    openStore,
    playPause: () => void dispatch("playPause"),
    next: () => void dispatch("next"),
    previous: () => void dispatch("previous"),
  };
}
