import { useEffect, useState } from "react";
import { searchPlaces } from "./mapboxSearch";

export type PlaceSearchResult = Awaited<ReturnType<typeof searchPlaces>>[number];

/** Debounces Mapbox place search and keeps stale network responses out of the UI. */
export function usePlaceSearch(accessToken: string, query: string) {
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const text = query.trim();
    if (!text) {
      setResults([]);
      setLoading(false);
      setComplete(false);
      setError("");
      return () => { active = false; };
    }
    if (!accessToken) {
      setResults([]);
      setLoading(false);
      setComplete(true);
      setError("Map search unavailable without a Mapbox token.");
      return () => { active = false; };
    }
    setResults([]);
    setLoading(true);
    setComplete(false);
    setError("");
    const timer = setTimeout(() => {
      void searchPlaces(accessToken, text)
        .then((places) => { if (active) setResults(places); })
        .catch(() => {
          if (active) setError("Map search failed — check your network and retry.");
        })
        .finally(() => {
          if (active) {
            setLoading(false);
            setComplete(true);
          }
        });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [accessToken, attempt, query]);

  return {
    results,
    loading,
    complete,
    error,
    retry: () => setAttempt((value) => value + 1),
  };
}
