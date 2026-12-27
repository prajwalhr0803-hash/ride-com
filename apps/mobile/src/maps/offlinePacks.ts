import Mapbox from "@rnmapbox/maps";

import type { GeoBounds } from "../interfaces/offline";

/** Zoom range downloaded for offline packs: city context while riding. */
export const OFFLINE_MIN_ZOOM = 10;
export const OFFLINE_MAX_ZOOM = 16;

/** Progress callback shape from the native offline manager. */
export type PackProgress = (percentage: number) => void;

/** Download one corridor bounds as a Mapbox offline pack. Throws without a token. */
export async function downloadCorridorPack(
  name: string,
  bounds: GeoBounds,
  accessToken: string,
  onProgress?: PackProgress,
): Promise<void> {
  if (!accessToken) throw new Error("Mapbox token not configured");
  Mapbox.setAccessToken(accessToken);
  await Mapbox.offlineManager.createPack(
    {
      name,
      styleURL: Mapbox.StyleURL.Street,
      bounds: [bounds.ne, bounds.sw],
      minZoom: OFFLINE_MIN_ZOOM,
      maxZoom: OFFLINE_MAX_ZOOM,
      metadata: { app: "ride-com" },
    },
    (_pack, status) => onProgress?.(status.percentage ?? 0),
  );
}
