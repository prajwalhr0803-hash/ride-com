/** Builds the spectator viewer URL for a share token: the spectator app
 *  reads the token from /watch/<token> (or ?token=). Base comes from
 *  EXPO_PUBLIC_SPECTATOR_URL, defaulting to the local Vite dev server. */

export function buildViewerLink(
  token: string,
  baseUrl: string = process.env.EXPO_PUBLIC_SPECTATOR_URL ?? "http://localhost:5173",
): string {
  return `${baseUrl.replace(/\/+$/, "")}/watch/${token}`;
}
