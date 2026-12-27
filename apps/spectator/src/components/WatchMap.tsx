import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";

import type { WatchPosition } from "../interfaces/watch";

/** Fallback centre (Bengaluru) before the first fix arrives. */
const DEFAULT_CENTER: [number, number] = [77.5946, 12.9716];

interface WatchMapProps {
  position: WatchPosition | null;
  /** Mapbox public access token. Without one, coordinates render as text. */
  accessToken: string;
}

/** Mapbox GL map centred on the shared rider. No token: honest text fallback, never a fake map. */
export function WatchMap({ position, accessToken }: WatchMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (!accessToken || !containerRef.current || mapRef.current) return;
    mapboxgl.accessToken = accessToken;
    const center: [number, number] = position
      ? [position.lng, position.lat]
      : DEFAULT_CENTER;
    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center,
      zoom: 13,
    });
    markerRef.current = new mapboxgl.Marker().setLngLat(center).addTo(mapRef.current);
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Map is created once per token; recentring happens in the effect below.
  }, [accessToken]);

  useEffect(() => {
    if (!position || !mapRef.current || !markerRef.current) return;
    const lngLat: [number, number] = [position.lng, position.lat];
    markerRef.current.setLngLat(lngLat);
    mapRef.current.flyTo({ center: lngLat });
  }, [position]);

  if (!accessToken) {
    return (
      <div className="flex h-[40vh] w-full items-center justify-center rounded-xl bg-neutral-900 text-sm text-neutral-300">
        {position
          ? `Mapbox token not configured. Last position: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`
          : "Mapbox token not configured. Waiting for the first position."}
      </div>
    );
  }

  return <div ref={containerRef} className="h-[60vh] w-full rounded-xl" />;
}
