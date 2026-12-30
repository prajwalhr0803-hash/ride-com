/** Sequential multi-stop navigation, Google-Maps style: stops are
 *  navigated one by one in the preview order locked at start. Reaching
 *  a stop (within ARRIVAL_RADIUS_M, or via the manual Arrived action)
 *  shows the arrival choice: End navigation (stop stays pending) or
 *  proceed (stop marked done, route planned to the next stop). */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Coordinate } from "../navigation/navigation";
import {
  distanceMeters,
  type RouteStop,
  type StopStatus,
} from "../route/route";

export const ARRIVAL_RADIUS_M = 50;

interface UseSequentialStopsDeps {
  stops: RouteStop[];
  previewStops: RouteStop[];
  position: { lat: number; lng: number } | null;
  onSetStopStatus: (id: string, status: StopStatus) => void;
  onSelectDestination: (coordinate: Coordinate) => void;
  onClearRoute: () => void;
  onNavigationActiveChange: (active: boolean) => void;
}

export interface SequentialStops {
  activeStop: RouteStop | null;
  arrivedStop: RouteStop | null;
  nextStop: RouteStop | null;
  arrivedIndex: number;
  totalStops: number;
  startNavigation: () => void;
  proceedToNextStop: () => void;
  endNavigation: () => void;
  markArrived: () => void;
}

export function useSequentialStops({
  stops, previewStops, position, onSetStopStatus,
  onSelectDestination, onClearRoute, onNavigationActiveChange,
}: UseSequentialStopsDeps): SequentialStops {
  const [lockedOrderIds, setLockedOrderIds] = useState<string[] | null>(null);
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [arrivedStopId, setArrivedStopId] = useState<string | null>(null);

  const byId = useMemo(() => new Map(stops.map((s) => [s.id, s])), [stops]);
  const activeStop = activeStopId ? (byId.get(activeStopId) ?? null) : null;
  const arrivedStop = arrivedStopId ? (byId.get(arrivedStopId) ?? null) : null;

  const lockedStops = useMemo(
    () => (lockedOrderIds ?? []).flatMap((id) => {
      const stop = byId.get(id);
      return stop ? [stop] : [];
    }),
    [lockedOrderIds, byId],
  );

  const nextAfter = useCallback(
    (fromId: string | null): RouteStop | null => {
      const ordered = lockedStops.length > 0 ? lockedStops : previewStops;
      const fromIndex = fromId ? ordered.findIndex((s) => s.id === fromId) : -1;
      return (
        ordered.find(
          (s, i) =>
            i > fromIndex &&
            s.id !== fromId &&
            (s.status === "pending" || s.status === "active"),
        ) ?? null
      );
    },
    [lockedStops, previewStops],
  );

  const activate = useCallback(
    (stop: RouteStop) => {
      setActiveStopId(stop.id);
      setArrivedStopId(null);
      onSetStopStatus(stop.id, "active");
      onSelectDestination([stop.lng, stop.lat]);
      onNavigationActiveChange(false);
    },
    [onSetStopStatus, onSelectDestination, onNavigationActiveChange],
  );

  const startNavigation = useCallback(() => {
    const target = lockedOrderIds
      ? nextAfter(null)
      : (previewStops.find((s) => s.status === "pending" || s.status === "active") ?? null);
    if (!target) return;
    if (!lockedOrderIds) {
      setLockedOrderIds(previewStops.map((s) => s.id));
    }
    activate(target);
  }, [lockedOrderIds, previewStops, nextAfter, activate]);

  const endNavigation = useCallback(() => {
    const currentId = arrivedStopId ?? activeStopId;
    if (currentId) onSetStopStatus(currentId, "pending");
    setActiveStopId(null);
    setArrivedStopId(null);
    setLockedOrderIds(null);
    onClearRoute();
    onNavigationActiveChange(false);
  }, [arrivedStopId, activeStopId, onSetStopStatus, onClearRoute, onNavigationActiveChange]);

  const proceedToNextStop = useCallback(() => {
    if (!arrivedStopId) return;
    onSetStopStatus(arrivedStopId, "done");
    const next = nextAfter(arrivedStopId);
    if (next) {
      activate(next);
      return;
    }
    // Last stop reached: day complete.
    setActiveStopId(null);
    setArrivedStopId(null);
    setLockedOrderIds(null);
    onClearRoute();
    onNavigationActiveChange(false);
  }, [arrivedStopId, onSetStopStatus, nextAfter, activate, onClearRoute, onNavigationActiveChange]);

  const markArrived = useCallback(() => {
    if (activeStopId) {
      setArrivedStopId(activeStopId);
      onNavigationActiveChange(false);
    }
  }, [activeStopId, onNavigationActiveChange]);

  useEffect(() => {
    if (!activeStop || arrivedStopId || !position) return;
    if (distanceMeters(position, activeStop) <= ARRIVAL_RADIUS_M) {
      setArrivedStopId(activeStop.id);
      onNavigationActiveChange(false);
    }
  }, [activeStop, arrivedStopId, position, onNavigationActiveChange]);

  const arrivedIndex = arrivedStop && lockedOrderIds
    ? lockedOrderIds.indexOf(arrivedStop.id)
    : -1;

  return {
    activeStop,
    arrivedStop,
    nextStop: nextAfter(arrivedStopId ?? activeStopId),
    arrivedIndex,
    totalStops: lockedOrderIds?.length ?? previewStops.length,
    startNavigation,
    proceedToNextStop,
    endNavigation,
    markArrived,
  };
}
