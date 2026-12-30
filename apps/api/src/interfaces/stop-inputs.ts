/** Body for POST /rides/{id}/stops. */
export interface CreateStopInput {
  /** Stop latitude. */
  lat: number;
  /** Stop longitude. */
  lng: number;
  /** Stop kind, e.g. "fuel", "food", "rest". */
  type: string;
  /** Map provider place id, when the stop comes from search results. */
  placeId?: string;
  /** Rider-facing stop name, e.g. "Tea break". Falls back to type. */
  label?: string;
}

/** One stop on a ride. */
export interface StopOutput {
  id: string;
  rideId: string;
  /** Map provider place id, when the stop comes from search results. */
  placeId: string | null;
  type: string;
  /** Rider-facing stop name. */
  label: string;
  lat: number;
  lng: number;
  /** User id of the rider who added the stop. */
  addedBy: string;
  /** When the stop was added, ms since epoch. */
  createdAt: number;
}
