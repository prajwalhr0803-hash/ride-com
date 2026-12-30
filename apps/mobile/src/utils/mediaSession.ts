/** JS bridge to the local media-session native module: in-app transport
 *  control and now-playing reads for the active Spotify session.
 *  The native module loads lazily (dynamic import) so importing this
 *  file never pulls expo-modules-core into non-native environments.
 *  Returns safe no-op defaults when the native module is absent
 *  (Expo Go, iOS, or a dev build predating the module). */

export interface NowPlaying {
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  isPlaying: boolean;
  canSkipNext: boolean;
  canSkipPrevious: boolean;
  packageName: string;
}

export type MediaTransportAction = "playPause" | "next" | "previous";

interface MediaSessionNative {
  getNowPlaying: () => Promise<NowPlaying | null>;
  dispatchTransport: (action: MediaTransportAction) => Promise<boolean>;
  isSpotifyInstalled: () => Promise<boolean>;
  isNotificationListenerEnabled: () => boolean;
  openNotificationListenerSettings: () => Promise<void>;
}

let cached: MediaSessionNative | null | undefined;

async function native(): Promise<MediaSessionNative | null> {
  if (cached !== undefined) return cached;
  try {
    const { requireNativeModule } = await import("expo-modules-core");
    cached = requireNativeModule<MediaSessionNative>("MediaSessionModule");
  } catch {
    cached = null;
  }
  return cached;
}

/** True when the native media-session module is linked in this build. */
export async function isMediaSessionAvailable(): Promise<boolean> {
  return (await native()) !== null;
}

/** Now-playing state for the Spotify session, or null when nothing is
 *  playing, Spotify has no active session, or access isn't granted. */
export async function getNowPlaying(): Promise<NowPlaying | null> {
  const mod = await native();
  if (!mod) return null;
  try {
    return await mod.getNowPlaying();
  } catch {
    return null;
  }
}

/** Send a transport key event to the active media session, in-app.
 *  Returns false when the native module is unavailable so callers can
 *  fall back to media-key intents. */
export async function dispatchMediaTransport(action: MediaTransportAction): Promise<boolean> {
  const mod = await native();
  if (!mod) return false;
  try {
    return await mod.dispatchTransport(action);
  } catch {
    return false;
  }
}

/** Whether the Spotify app is installed. Assumes yes when the native
 *  module is missing, so older builds keep the previous behavior. */
export async function isSpotifyInstalled(): Promise<boolean> {
  const mod = await native();
  if (!mod) return true;
  try {
    return await mod.isSpotifyInstalled();
  } catch {
    return true;
  }
}

/** Whether the user granted notification access for track-info reads. */
export async function isNotificationListenerEnabled(): Promise<boolean> {
  const mod = await native();
  if (!mod) return false;
  try {
    return mod.isNotificationListenerEnabled();
  } catch {
    return false;
  }
}

/** Open system Settings → Notification access for this app. */
export async function openNotificationListenerSettings(): Promise<void> {
  const mod = await native();
  if (!mod) return;
  try {
    await mod.openNotificationListenerSettings();
  } catch {
    // Settings screen unavailable; the card simply keeps controls-only mode.
  }
}
