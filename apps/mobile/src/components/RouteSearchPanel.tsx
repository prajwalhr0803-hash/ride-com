/** Google-Maps-style route panel pinned to the top of the map (no drawer):
 *  Your location → stops → + Add stop → destination, one shared search
 *  field, results applied to the active field, inline preview + Start. */
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors } from "../design/styles";
import type { Coordinate } from "../navigation/navigation";
import type { RouteStop, StopOrderMode, StopPriority } from "../route/route";
import { usePlaceSearch, type PlaceSearchResult } from "../utils/usePlaceSearch";
import type { StopCandidate } from "../app/useStopFlow";
import { Icon } from "./Icon";
import { RoutePreview } from "./RoutePreview";
import { RouteSearchResults } from "./RouteSearchResults";
import { StopWaypointRow } from "./StopWaypointRow";
import { routeSearchPanelStyles } from "./RouteSearchPanel.styles";

type ActiveField = "add" | "destination";

interface RouteSearchPanelProps {
  accessToken: string;
  position: { lat: number; lng: number } | null;
  stops: RouteStop[];
  previewStops: RouteStop[];
  orderMode: StopOrderMode;
  onOrderModeChange: (mode: StopOrderMode) => void;
  recentSearches: StopCandidate[];
  destinationLabel: string | null;
  onAddStopCandidate: (candidate: StopCandidate) => void;
  onDestinationSelect: (coordinate: Coordinate, label: string) => void;
  onClearDestination: () => void;
  onDropPinRequest: () => void;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onUpdateStop: (id: string, patch: { label: string; due?: string; priority: StopPriority }) => void;
  onDeleteStop: (id: string) => void;
  onStartNavigation: () => void;
  /** Bump to force-collapse the panel (navigation started / leg planned). */
  collapseKey?: number;
}

export function RouteSearchPanel({
  accessToken, position, stops, previewStops, orderMode, onOrderModeChange,
  recentSearches, destinationLabel, onAddStopCandidate, onDestinationSelect,
  onClearDestination, onDropPinRequest, onMoveStop, onUpdateStop, onDeleteStop,
  onStartNavigation,
  collapseKey = 0,
}: RouteSearchPanelProps) {
  const styles = StyleSheet.create(routeSearchPanelStyles);
  const [expanded, setExpanded] = useState(false);
  const [activeField, setActiveField] = useState<ActiveField>("destination");
  const [query, setQuery] = useState("");
  const { results, loading, complete, error, retry } = usePlaceSearch(accessToken, expanded ? query : "");

  useEffect(() => {
    if (collapseKey > 0) {
      setExpanded(false);
      setQuery("");
    }
  }, [collapseKey]);

  const applyCandidate = (candidate: StopCandidate, coordinate: Coordinate) => {
    if (activeField === "destination") {
      onDestinationSelect(coordinate, candidate.label);
      setQuery("");
      setExpanded(false);
      return;
    }
    onAddStopCandidate(candidate);
    setQuery("");
  };

  const applyResult = (result: PlaceSearchResult) => {
    applyCandidate(
      { lat: result.coordinate[1], lng: result.coordinate[0], label: result.label, placeId: result.placeId },
      result.coordinate,
    );
  };

  if (!expanded) {
    return (
      <View style={styles.card}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Search stops or address"
          onPress={() => setExpanded(true)}
          style={styles.collapsedRow}
          activeOpacity={0.7}
        >
          <Icon name="Search" size={20} color={colors.mutedForeground} />
          <Text style={styles.collapsedText} numberOfLines={1}>
            {destinationLabel ?? (stops.length > 0 ? `${stops.length} stop${stops.length !== 1 ? "s" : ""} · Search stops or address` : "Search stops or address")}
          </Text>
          <Icon name="Route" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Collapse route search"
          onPress={() => { setExpanded(false); setQuery(""); }}
          style={styles.backButton}
        >
          <Icon name="ChevronRight" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.searchInputWrap}>
          <TextInput
            style={styles.searchInput}
            placeholder={activeField === "destination" ? "Choose destination" : "Search stops or address"}
            value={query}
            onChangeText={setQuery}
            placeholderTextColor={colors.mutedForeground}
            autoCorrect={false}
            autoCapitalize="words"
            returnKeyType="done"
            autoFocus
            accessibilityLabel="Route search"
          />
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.waypointRow}>
          <View style={styles.originDot}><Icon name="Gps" size={16} color={colors.primary} /></View>
          <View style={styles.rowMain}><Text style={styles.rowTitle}>Your location</Text></View>
        </View>

        {stops.map((stop, index) => (
          <StopWaypointRow
            key={stop.id}
            stop={stop}
            index={index}
            onMoveStop={onMoveStop}
            onUpdateStop={onUpdateStop}
            onDeleteStop={onDeleteStop}
          />
        ))}

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add stop"
          accessibilityState={{ selected: activeField === "add" }}
          onPress={() => setActiveField("add")}
          style={[styles.addStopRow, activeField === "add" && styles.waypointRowActive]}
        >
          <View style={styles.originDot}><Icon name="Plus" size={16} color={colors.primary} /></View>
          <Text style={styles.addStopText}>Add stop</Text>
        </TouchableOpacity>

        <View style={[styles.waypointRow, activeField === "destination" && styles.waypointRowActive]}>
          <View style={styles.originDot}><Icon name="Flag" size={16} color={colors.primary} /></View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Choose destination"
            onPress={() => setActiveField("destination")}
            style={styles.rowMain}
            activeOpacity={0.7}
          >
            <Text style={styles.rowTitle} numberOfLines={1}>{destinationLabel ?? "Destination"}</Text>
            <Text style={styles.rowSub}>{destinationLabel ? "Final destination" : "Tap, then search above"}</Text>
          </TouchableOpacity>
          {destinationLabel && (
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Clear destination" onPress={onClearDestination} style={styles.iconButton}>
              <Icon name="Close" size={18} color={colors.destructive} />
            </TouchableOpacity>
          )}
        </View>

        <RouteSearchResults
          query={query}
          results={results}
          loading={loading}
          complete={complete}
          error={error}
          onRetry={retry}
          recentSearches={recentSearches}
          stops={stops}
          addingStop={activeField === "add"}
          position={position}
          onApplyResult={applyResult}
          onApplyCandidate={applyCandidate}
        />

        {activeField === "add" && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Drop a pin on the map"
            onPress={() => { setExpanded(false); setQuery(""); onDropPinRequest(); }}
            style={styles.pinRow}
          >
            <Icon name="MapPin" size={18} color={colors.primary} />
            <Text style={styles.pinText}>Drop a pin on the map</Text>
          </TouchableOpacity>
        )}

        {previewStops.length > 0 && (
          <RoutePreview
            stops={previewStops}
            origin={position}
            orderMode={orderMode}
            onOrderModeChange={onOrderModeChange}
            onStartNavigation={onStartNavigation}
          />
        )}
      </ScrollView>
    </View>
  );
}
