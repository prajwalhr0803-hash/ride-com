/** Mapbox geocoding search for destinations. Returns up to 5 results. */
export async function searchPlaces(
  accessToken: string,
  query: string,
): Promise<{ label: string; coordinate: [number, number] }[]> {
  if (!query.trim()) return [];
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${accessToken}&limit=5`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Search failed");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("features" in data)) return [];
  const features = data.features;
  if (!Array.isArray(features)) return [];
  return features.flatMap((feature: unknown) => {
    if (!feature || typeof feature !== "object" || !("center" in feature)) return [];
    const center = feature.center;
    if (!Array.isArray(center) || center.length < 2 ||
      typeof center[0] !== "number" || typeof center[1] !== "number") return [];
    return [{
      label: "place_name" in feature && typeof feature.place_name === "string"
        ? feature.place_name
        : query,
      coordinate: [center[0], center[1]] as [number, number],
    }];
  });
}
