/** One rider position as returned by GET /watch/:token (recordedAt is ISO). */
export interface WatchPosition {
  lat: number;
  lng: number;
  recordedAt: string;
}

/** Spectator view payload from the api. */
export interface WatchView {
  rideId: string;
  rideStatus: string;
  member: { id: string; name: string };
  position: WatchPosition | null;
  sosActive: boolean;
}
