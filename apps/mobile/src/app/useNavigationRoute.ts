import { useEffect, useState } from "react";
import type { QueuedPoint } from "../interfaces/offline";
import type { Coordinate, NavigationService } from "../navigation/navigation";
import type { Route } from "../navigation/types";

interface RouteSelection {
  route: Route | null;
  suggestion: Route | null;
  timeSavedSeconds: number;
}

interface UseNavigationRouteOptions {
  navigation: NavigationService | null;
  position: QueuedPoint | null;
  locate: () => Promise<boolean>;
  onMessage: (message: string) => void;
}

/** Plans, selects, and releases routes for the ride map. */
export function useNavigationRoute({
  navigation,
  position,
  locate,
  onMessage,
}: UseNavigationRouteOptions) {
  const [selection, setSelection] = useState<RouteSelection>(() => ({
    route: navigation?.getRoute() ?? null,
    suggestion: null,
    timeSavedSeconds: 0,
  }));
  const [destination, setDestination] = useState<Coordinate | null>(null);
  const [planPending, setPlanPending] = useState(false);
  const [planning, setPlanning] = useState(false);

  useEffect(() => {
    if (!planPending || !destination || !position) return;
    setPlanPending(false);
    setPlanning(true);
    onMessage("");
    if (!navigation) {
      setPlanning(false);
      onMessage("Navigation is unavailable.");
      return;
    }
    void navigation
      .planRoute([position.lng, position.lat], destination)
      .then((route) => setSelection({
        route,
        suggestion: navigation.getSuggestedRoute(),
        timeSavedSeconds: 0,
      }))
      .catch((error: unknown) => {
        onMessage(errorMessage(error, "Could not plan this route."));
      })
      .finally(() => setPlanning(false));
  }, [destination, navigation, onMessage, planPending, position]);

  const selectDestination = (coordinate: Coordinate) => {
    if (navigation?.getRoute()) navigation.stopNavigation();
    setSelection({ route: null, suggestion: null, timeSavedSeconds: 0 });
    setDestination(coordinate);
    setPlanPending(true);
    onMessage(position ? "Planning route to destination…" : "Finding your location to plan the route…");
    if (!position) void locate();
  };

  const acceptSuggestion = () => {
    const { route, suggestion } = selection;
    if (!navigation || !route || !suggestion) return;
    try {
      const selected = navigation.selectRoute(suggestion.id);
      setSelection({
        route: selected,
        suggestion: null,
        timeSavedSeconds: route.durationSeconds - selected.durationSeconds,
      });
    } catch (error: unknown) {
      onMessage(errorMessage(error, "Could not select the suggested route."));
    }
  };

  const rejectSuggestion = () => {
    setSelection((current) => ({ ...current, suggestion: null }));
  };

  const clearRoute = () => {
    navigation?.stopNavigation();
    setSelection({ route: null, suggestion: null, timeSavedSeconds: 0 });
    setDestination(null);
    setPlanPending(false);
    onMessage("");
  };

  return {
    ...selection,
    destination,
    planning,
    selectDestination,
    acceptSuggestion,
    rejectSuggestion,
    clearRoute,
  };
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
