/** Spotify player state types for the in-app music control card.
 *  These model the Spotify App Remote PlayerState and related types.
 *  The native Spotify App Remote SDK (Android AAR) populates these;
 *  this layer is pure TypeScript with no Spotify API calls. */

export interface SpotifyTrack {
  uri: string;
  name: string;
  artist: string;
  album: string;
  imageUri: string | null;
  durationMs: number;
}

export interface SpotifyPlaybackOptions {
  shuffle: boolean;
  repeat: "off" | "track" | "context";
}

export interface SpotifyPlayerRestrictions {
  canSkipNext: boolean;
  canSkipPrevious: boolean;
  canToggleShuffle: boolean;
  canToggleRepeat: boolean;
}

export interface SpotifyPlayerState {
  track: SpotifyTrack | null;
  isPaused: boolean;
  playbackPositionMs: number;
  playbackOptions: SpotifyPlaybackOptions;
  playbackRestrictions: SpotifyPlayerRestrictions;
}

/** Connection state for the Spotify App Remote SDK. */
export type SpotifyConnectionState =
  | "not_connected"     // User hasn't tapped connect yet
  | "connecting"        // Connecting to Spotify app
  | "connected"         // Connected and receiving player state
  | "not_installed"     // Spotify app not installed on device
  | "disconnected"      // Was connected, now disconnected
  | "error";            // Connection or playback error

/** Props for the SpotifyMusicCard component. */
export interface SpotifyMusicCardProps {
  /** Whether navigation is active (collapses the card). */
  navigationActive: boolean;
  /** Whether the user has chosen to hide the card. */
  isHidden: boolean;
  /** Toggle the hidden state. */
  onToggleHidden: () => void;
  /** Called when the user taps "Connect Spotify". */
  onConnect: () => void;
  /** Called when the user taps "Retry" after an error. */
  onRetry: () => void;
  /** Called when the user taps "Open Spotify" in expanded mode. */
  onOpenSpotify: () => void;
  /** Called when the user taps "Open store" when Spotify not installed. */
  onOpenStore: () => void;
  /** Called when the user taps previous track. */
  onMediaPrevious?: () => void;
  /** Called when the user taps play/pause. */
  onMediaPlayPause?: () => void;
  /** Called when the user taps next track. */
  onMediaNext?: () => void;
  /** Current playback state (null when not connected). */
  playerState: SpotifyPlayerState | null;
  /** Current connection state. */
  connectionState: SpotifyConnectionState;
  /** Error message when connectionState is "error". */
  errorMessage: string | null;
  /** Compact mode: when navigating, transport moves inline in the header. */
  compact: boolean;
  /** Whether notification access lets the card show track names. */
  trackInfoAccessGranted?: boolean;
  /** Opens system notification-access settings (track-info permission). */
  onShowTrackInfoAccess?: () => void;
}

/** Spotify App Remote SDK configuration. */
export interface SpotifyConfig {
  clientId: string;
  redirectUri: string;
  /** Scopes required for playback control. */
  scopes: string[];
}

export const SPOTIFY_CONFIG: SpotifyConfig = {
  clientId: "", // Set in Spotify developer dashboard
  redirectUri: "ridecom://spotify-callback",
  scopes: [
    "app-remote-control",
    "streaming",
    "user-read-playback-state",
    "user-modify-playback-state",
  ],
};

/** Spotify brand colors. */
export const SPOTIFY_COLORS = {
  green: "#1DB954",
  greenHover: "#1ED760",
  black: "#191414",
  darkGray: "#282828",
  gray: "#656565",
  lightGray: "#B3B3B3",
  white: "#FFFFFF",
} as const;
