/** Multi-stop flow state for the Google-Maps-style top search panel:
 *  pin-drop mode, recent searches, preview ordering, and next-stop
 *  navigation. The panel itself (expanded/collapsed, active field) is
 *  local UI state in RouteSearchPanel — there are no sheets/drawers. */
import { useMemo, useState } from "react";
import type { Coordinate } from "../navigation/navigation";
import {
  nextPendingStop,
  orderedStops,
  type RoutePlan,
  type RouteStop,
  type StopOrderMode,
} from "../route/route";

/** Place picked from stop search (or a dropped pin). */
export interface StopCandidate {
  lat: number;
  lng: number;
  label: string;
  placeId?: string;
  customer?: string;
}

export interface StopFlowInput {
  lat: number; lng: number; type: string;
  label?: string; placeId?: string; address?: string; customer?: string;
}

interface UseStopFlowDeps {
  route: RoutePlan;
  origin: { lat: number; lng: number } | null;
  onAddStop: (input: StopFlowInput) => void;
  onSelectDestination: (coordinate: Coordinate) => void;
}

export interface StopFlow {
  pinDropMode: boolean;
  orderMode: StopOrderMode;
  onOrderModeChange: (mode: StopOrderMode) => void;
  recentSearches: StopCandidate[];
  previewStops: RouteStop[];
  onAddStopCandidate: (candidate: StopCandidate) => void;
  onDropPinRequest: () => void;
  onPinDropped: (lat: number, lng: number) => void;
  onStartNavigationToNextStop: () => void;
}

const MAX_RECENT = 5;

export function useStopFlow({ route, origin, onAddStop, onSelectDestination }: UseStopFlowDeps): StopFlow {
  const [pinDropMode, setPinDropMode] = useState(false);
  const [orderMode, setOrderMode] = useState<StopOrderMode>("fastest");
  const [recentSearches, setRecentSearches] = useState<StopCandidate[]>([]);

  const previewStops = useMemo(
    () =>
      orderedStops(route, orderMode, origin).filter(
        (s) => s.status === "pending" || s.status === "active",
      ),
    [route, orderMode, origin],
  );

  const remember = (candidate: StopCandidate) => {
    setRecentSearches((prev) => {
      const rest = prev.filter((r) =>
        candidate.placeId && r.placeId
          ? r.placeId !== candidate.placeId
          : r.label.toLowerCase() !== candidate.label.toLowerCase(),
      );
      return [candidate, ...rest].slice(0, MAX_RECENT);
    });
  };

  const addCandidate = (candidate: StopCandidate) => {
    remember(candidate);
    onAddStop({
      lat: candidate.lat,
      lng: candidate.lng,
      type: "custom",
      label: candidate.customer ?? candidate.label,
      placeId: candidate.placeId,
      address: candidate.label,
      customer: candidate.customer,
    });
  };

  return {
    pinDropMode,
    orderMode,
    onOrderModeChange: setOrderMode,
    recentSearches,
    previewStops,
    onAddStopCandidate: addCandidate,
    onDropPinRequest: () => setPinDropMode(true),
    onPinDropped: (lat, lng) => {
      setPinDropMode(false);
      addCandidate({ lat, lng, label: "Dropped pin" });
    },
    onStartNavigationToNextStop: () => {
      const next = nextPendingStop(previewStops);
      if (next) onSelectDestination([next.lng, next.lat]);
    },
  };
}
