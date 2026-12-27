import type { LocationPoint } from "@ride-com/shared/interfaces";

/** One queued GPS fix awaiting sync. Same shape as the wire LocationPoint. */
export type QueuedPoint = LocationPoint;

/** Minimal lat/lng pair for corridor math. */
export interface LatLng {
  lat: number;
  lng: number;
}

/** Offline-pack bounds in Mapbox order: NE then SW corner, each [lng, lat]. */
export interface GeoBounds {
  ne: [number, number];
  sw: [number, number];
}
