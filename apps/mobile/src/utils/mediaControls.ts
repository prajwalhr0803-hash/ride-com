/** Media control helpers that respect the architecture plan:
 *  - No Spotify or YouTube Music API is called.
 *  - Play/pause/skip use Android system media key intents via
 *    expo-linking's sendIntent, which controls whatever media session
 *    is active (Spotify, YouTube Music, etc.).
 *  - Jam sharing opens a native Spotify Jam link via Linking (no API).
 */

import { sendIntent, openURL } from "expo-linking";
import { Platform } from "react-native";

const MEDIA_ACTIONS = {
  playPause: "android.media.action.MEDIA_PLAY_PAUSE",
  next: "android.media.action.MEDIA_NEXT",
  previous: "android.media.action.MEDIA_PREVIOUS",
} as const;

/** Toggle play/pause on the active media session (Android only). */
export async function mediaPlayPause(): Promise<void> {
  if (Platform.OS !== "android") return;
  await sendIntent(MEDIA_ACTIONS.playPause);
}

/** Skip to the next track on the active media session (Android only). */
export async function mediaNext(): Promise<void> {
  if (Platform.OS !== "android") return;
  await sendIntent(MEDIA_ACTIONS.next);
}

/** Skip to the previous track on the active media session (Android only). */
export async function mediaPrevious(): Promise<void> {
  if (Platform.OS !== "android") return;
  await sendIntent(MEDIA_ACTIONS.previous);
}

/** Open a native Spotify Jam link. The link is handed to the Spotify app;
 *  no Spotify API is called. */
export async function openSpotifyJamLink(jamLink: string): Promise<void> {
  await openURL(jamLink);
}
