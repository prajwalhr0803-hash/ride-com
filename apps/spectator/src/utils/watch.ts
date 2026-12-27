/** Extract the share token from /watch/<token> or ?token=<token> links. */
export function parseToken(pathname: string, search: string): string | null {
  const match = pathname.match(/^\/watch\/([^/]+)\/?$/);
  if (match?.[1]) return decodeURIComponent(match[1]);
  return new URLSearchParams(search).get("token");
}

/** True when the shared link has expired or been revoked (api says 404/410). */
export function isLinkGone(status: number): boolean {
  return status === 404 || status === 410;
}

/** Age label for a stale marker, e.g. "12m ago". Never renders a stale fix as live. */
export function ageLabel(ageSecondsValue: number): string {
  if (ageSecondsValue < 60) return `${ageSecondsValue}s ago`;
  const minutes = Math.floor(ageSecondsValue / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}
