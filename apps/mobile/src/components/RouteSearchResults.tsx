/** Search results + recents for the route panel. Every Mapbox result is
 *  shown (no tab filtering — that hid most results); places already in
 *  the route render as a disabled "Added" row in add mode. */
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors } from "../design/styles";
import type { Coordinate } from "../navigation/navigation";
import { distanceMeters, isDuplicateStop, type RouteStop } from "../route/route";
import type { PlaceSearchResult } from "../utils/usePlaceSearch";
import type { StopCandidate } from "../app/useStopFlow";
import { Icon } from "./Icon";
import { routeSearchPanelStyles } from "./RouteSearchPanel.styles";

interface RouteSearchResultsProps {
  query: string;
  results: PlaceSearchResult[];
  loading: boolean;
  complete: boolean;
  error: string;
  onRetry: () => void;
  recentSearches: StopCandidate[];
  stops: RouteStop[];
  /** True when the shared search field targets a new stop (vs destination). */
  addingStop: boolean;
  position: { lat: number; lng: number } | null;
  onApplyResult: (result: PlaceSearchResult) => void;
  onApplyCandidate: (candidate: StopCandidate, coordinate: Coordinate) => void;
}

export function RouteSearchResults({
  query, results, loading, complete, error, onRetry, recentSearches,
  stops, addingStop, position, onApplyResult, onApplyCandidate,
}: RouteSearchResultsProps) {
  const styles = StyleSheet.create(routeSearchPanelStyles);
  const isAdded = (candidate: StopCandidate) => addingStop && isDuplicateStop(stops, candidate);

  const addedChip = (
    <View style={styles.addedChip}><Text style={styles.addedChipText}>Added</Text></View>
  );

  if (query.trim()) {
    return (
      <View>
        <Text style={styles.sectionLabel}>Results</Text>
        {results.map((result) => {
          const candidate: StopCandidate = {
            lat: result.coordinate[1], lng: result.coordinate[0],
            label: result.label, placeId: result.placeId,
          };
          const added = isAdded(candidate);
          return (
            <TouchableOpacity
              key={`${result.placeId ?? result.label}-${result.coordinate.join(",")}`}
              accessibilityRole="button"
              accessibilityLabel={added ? `Added ${result.label}` : `Use ${result.label}`}
              accessibilityState={{ disabled: added }}
              disabled={added}
              onPress={() => onApplyResult(result)}
              style={styles.resultRow}
              activeOpacity={0.7}
            >
              <Icon name="MapPin" size={18} color={colors.primary} />
              <View style={styles.resultTextWrap}>
                <Text style={styles.rowTitle} numberOfLines={1}>{result.label}</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {added ? "Already in route" : subtitleFor(result, position)}
                </Text>
              </View>
              {added && addedChip}
            </TouchableOpacity>
          );
        })}
        {loading && <Text style={styles.statusText}>Searching places…</Text>}
        {complete && !error && results.length === 0 && <Text style={styles.statusText}>No places found.</Text>}
        {!!error && (
          <View style={styles.feedbackRow}>
            <Text style={styles.statusText}>{error}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Retry search" onPress={onRetry} style={styles.iconButton}>
              <Text style={styles.smallButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  if (recentSearches.length === 0) return null;

  return (
    <View>
      <Text style={styles.sectionLabel}>Recent</Text>
      {recentSearches.map((candidate) => {
        const added = isAdded(candidate);
        return (
          <TouchableOpacity
            key={`${candidate.placeId ?? candidate.label}-${candidate.lat}`}
            accessibilityRole="button"
            accessibilityLabel={added ? `Added ${candidate.label}` : `Use ${candidate.label}`}
            accessibilityState={{ disabled: added }}
            disabled={added}
            onPress={() => onApplyCandidate(candidate, [candidate.lng, candidate.lat])}
            style={styles.resultRow}
            activeOpacity={0.7}
          >
            <Icon name="MapPin" size={18} color={colors.mutedForeground} />
            <View style={styles.resultTextWrap}>
              <Text style={styles.rowTitle} numberOfLines={1}>{candidate.label}</Text>
              <Text style={styles.rowSub}>{added ? "Already in route" : "Recent search"}</Text>
            </View>
            {added && addedChip}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function subtitleFor(result: PlaceSearchResult, position: { lat: number; lng: number } | null): string {
  if (!position) return result.label;
  const meters = distanceMeters(position, { lat: result.coordinate[1], lng: result.coordinate[0] });
  return `${result.label} · ${meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`}`;
}
