import type { WatchView } from "../interfaces/watch";
import { isLinkGone } from "../utils/watch";

/** Error carrying the api status so the page can show expired vs unreachable. */
export class WatchError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Watch request failed with status ${status}`);
    this.status = status;
  }

  get linkGone(): boolean {
    return isLinkGone(this.status);
  }
}

/** Fetch the spectator view for a raw share token. Base defaults to same origin (dev proxy). */
export async function fetchWatch(
  token: string,
  baseUrl = "",
  fetchFn: typeof fetch = fetch,
): Promise<WatchView> {
  const response = await fetchFn(`${baseUrl}/watch/${encodeURIComponent(token)}`);
  if (!response.ok) throw new WatchError(response.status);
  return (await response.json()) as WatchView;
}
