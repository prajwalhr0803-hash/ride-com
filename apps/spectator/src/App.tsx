import { useEffect, useState } from "react";
import { Card } from "@prajwalraopersonal/my-ui/ui/card";
import { ageSeconds, isStale } from "@ride-com/shared/utils/age";

import { WatchError, fetchWatch } from "./api/watchClient";
import { WatchMap } from "./components/WatchMap";
import type { WatchView } from "./interfaces/watch";
import { ageLabel, parseToken } from "./utils/watch";

/** Spectator refresh cadence from the plan document. */
const REFRESH_MS = 15_000;

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN ?? "";
const API_BASE_URL = import.meta.env.VITE_WATCH_API_BASE ?? "";

/** Expiring-link spectator page: one rider, live position, SOS banner, stale marking. */
export function App() {
  const [token] = useState(() =>
    parseToken(window.location.pathname, window.location.search),
  );
  const [view, setView] = useState<WatchView | null>(null);
  const [linkGone, setLinkGone] = useState(false);
  const [unreachable, setUnreachable] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const load = async () => {
      try {
        const next = await fetchWatch(token, API_BASE_URL);
        if (!cancelled) {
          setView(next);
          setUnreachable(false);
        }
      } catch (error) {
        if (cancelled) return;
        if (error instanceof WatchError && error.linkGone) setLinkGone(true);
        else setUnreachable(true);
      }
    };
    void load();
    const timer = setInterval(() => void load(), REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [token]);

  if (!token) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p>No watch token in this link.</p>
      </main>
    );
  }

  if (linkGone) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p>This link has expired or sharing was stopped.</p>
      </main>
    );
  }

  const position = view?.position ?? null;
  const recordedMs = position ? Date.parse(position.recordedAt) : null;
  const nowMs = Date.now();
  const stale = recordedMs !== null && isStale(recordedMs, nowMs);
  const age = recordedMs !== null ? ageLabel(ageSeconds(recordedMs, nowMs)) : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-4 bg-neutral-950 p-6 text-neutral-100">
      <header>
        <h1 className="text-2xl font-semibold">
          {view ? `${view.member.name} — live watch` : "Live watch"}
        </h1>
        {view && <p className="text-sm text-neutral-400">Ride status: {view.rideStatus}</p>}
      </header>

      {view?.sosActive && (
        <p role="alert" className="rounded-xl bg-red-700 px-4 py-3 font-semibold text-white">
          SOS active — this rider has triggered an SOS.
        </p>
      )}

      <Card className="border-neutral-800 bg-neutral-900 p-4">
        <WatchMap position={position} accessToken={MAPBOX_ACCESS_TOKEN} />
        <p className="pt-3 text-sm text-neutral-300">
          {!view && "Loading latest position…"}
          {view && !position && "Waiting for the first position from the rider."}
          {view && position && stale && `Last seen ${age} — position may be outdated.`}
          {view && position && !stale && `Updated ${age}.`}
        </p>
        {unreachable && (
          <p className="pt-1 text-sm text-amber-400">
            Could not reach the server — retrying automatically.
          </p>
        )}
      </Card>
    </main>
  );
}
