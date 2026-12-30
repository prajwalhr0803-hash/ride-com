/** Multi-stop handlers for the wireframe add/edit/preview flow.
 *  Add is duplicate-blocked and persisted through the stops API;
 *  move/update/delete are local planning changes (the API has no
 *  stop update/delete endpoints yet) and drive preview recalculation. */
import type { Dispatch, SetStateAction } from "react";
import type { Session } from "../api/apiClient";
import {
  addStopToPlan,
  isDuplicateStop,
  MAX_INTERMEDIATE_STOPS,
  removeStop,
  reorderStops,
  setStopStatus,
  updateStop,
  type RoutePlan,
  type StopPriority,
  type StopStatus,
} from "../route/route";

export interface RouteStopInput {
  lat: number; lng: number; type: string; label?: string;
  placeId?: string; address?: string; customer?: string;
  due?: string; priority?: StopPriority;
}

export interface StopPatch {
  label: string;
  due?: string;
  priority: StopPriority;
}

interface RouteStopHandlerDeps {
  session: Session | null;
  rideId: string | null;
  route: RoutePlan;
  setRoute: Dispatch<SetStateAction<RoutePlan>>;
  setActionStatus: (status: string) => void;
  setError: (error: string) => void;
  addStopToApi: (
    token: string,
    rideId: string,
    input: { lat: number; lng: number; type: string; label?: string; placeId?: string },
  ) => Promise<unknown>;
}

export function createRouteStopHandlers(deps: RouteStopHandlerDeps) {
  const { session, rideId, route, setRoute, setActionStatus, setError, addStopToApi } = deps;

  const handleAddStop = async (input: RouteStopInput) => {
    if (!session || !rideId) return;
    if (isDuplicateStop(route.stops, input)) {
      setActionStatus("Already in route — duplicates are blocked.");
      return;
    }
    if (route.stops.length >= MAX_INTERMEDIATE_STOPS) {
      setActionStatus("Stop limit reached — max 8 intermediate stops.");
      return;
    }
    setActionStatus("Adding stop…");
    try {
      await addStopToApi(session.accessToken, rideId, {
        lat: input.lat, lng: input.lng, type: input.type,
        label: input.label, placeId: input.placeId,
      });
      setRoute((prev) => addStopToPlan(prev, {
        id: `stop-${Date.now()}`, lat: input.lat, lng: input.lng,
        label: input.label ?? input.type, type: input.type,
        placeId: input.placeId, address: input.address ?? input.label,
        customer: input.customer, due: input.due,
        priority: input.priority ?? "normal", status: "pending",
      }) ?? prev);
      setActionStatus("Stop added.");
    } catch {
      setError("Could not add stop.");
      setActionStatus("Could not add stop — check connection and retry.");
    }
  };

  const handleMoveStop = (fromIndex: number, toIndex: number) => {
    if (!session || !rideId) return;
    setRoute((prev) => reorderStops(prev, fromIndex, toIndex));
  };

  const handleUpdateStop = (id: string, patch: StopPatch) => {
    setRoute((prev) =>
      updateStop(prev, id, { label: patch.label, address: patch.label, due: patch.due, priority: patch.priority }),
    );
  };

  const handleDeleteStop = (id: string) => {
    setRoute((prev) => removeStop(prev, id));
    setActionStatus("Stop removed.");
  };

  const handleSetStopStatus = (id: string, status: StopStatus) => {
    setRoute((prev) => setStopStatus(prev, id, status));
  };

  return { handleAddStop, handleMoveStop, handleUpdateStop, handleDeleteStop, handleSetStopStatus };
}
