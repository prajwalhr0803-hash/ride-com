import type { GeoBounds, LatLng } from "../interfaces/offline";

/** Metres per degree of latitude (approx, good enough for corridor padding). */
const METERS_PER_DEG_LAT = 111320;

/** Default corridor padding around the route, metres. */
export const DEFAULT_CORRIDOR_PADDING_M = 2000;

/** Bounding box of route points padded by `paddingM` metres on every side, ready for an offline pack. */
export function corridorBounds(
  points: readonly LatLng[],
  paddingM: number = DEFAULT_CORRIDOR_PADDING_M,
): GeoBounds {
  if (points.length === 0) {
    throw new Error("corridorBounds needs at least one point");
  }
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const point of points) {
    minLat = Math.min(minLat, point.lat);
    maxLat = Math.max(maxLat, point.lat);
    minLng = Math.min(minLng, point.lng);
    maxLng = Math.max(maxLng, point.lng);
  }
  const centerLat = (minLat + maxLat) / 2;
  const latDelta = paddingM / METERS_PER_DEG_LAT;
  const cosLat = Math.max(Math.abs(Math.cos((centerLat * Math.PI) / 180)), 0.01);
  const lngDelta = paddingM / (METERS_PER_DEG_LAT * cosLat);
  return {
    ne: [maxLng + lngDelta, maxLat + latDelta],
    sw: [minLng - lngDelta, minLat - latDelta],
  };
}
