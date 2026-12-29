import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";
import type { Coordinate } from "../navigation/navigation";
import { usePlaceSearch } from "../utils/usePlaceSearch";

interface DestinationSearchProps {
  accessToken: string;
  query: string;
  onQueryChange: (query: string) => void;
  onResultPress: (coordinate: Coordinate) => void;
  onAddStop?: (coordinate: Coordinate, label: string) => void;
  onClose: () => void;
  stopMode?: boolean;
  onToggleStopMode?: () => void;
}

/** Destination search bar + results overlay, always visible above the map
 *  (Google Maps UX — no separate "Plan a route" button). */
export function DestinationSearch({
  accessToken,
  query,
  onQueryChange,
  onResultPress,
  onAddStop,
  onClose,
  stopMode = false,
  onToggleStopMode,
}: DestinationSearchProps) {
  const { results, loading, complete, error, retry } = usePlaceSearch(accessToken, query);

  return (
    <View style={[styles.root, { top: spacing[2] }]}>
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search destination…"
            value={query}
            onChangeText={onQueryChange}
            placeholderTextColor={colors.mutedForeground}
            autoCorrect={false}
            autoCapitalize="words"
            returnKeyType="done"
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={stopMode ? "Stop adding stops" : "Add stop"}
            style={styles.pinInside}
            onPress={onToggleStopMode}
          >
            <Icon name={stopMode ? "Close" : "MapPin"} size={20} color={stopMode ? colors.destructiveForeground : colors.primary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={onClose}
          style={styles.closeSearch}
        >
          <Icon name="Close" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {!!query.trim() && (
        <ScrollView
          style={styles.searchResults}
          contentContainerStyle={styles.searchResultsContent}
        >
          {results.map((result) => (
            <TouchableOpacity
              key={`${result.label}-${result.coordinate.join(",")}`}
              accessibilityRole="button"
              accessibilityLabel={`Go to ${result.label}`}
              onPress={() => {
                if (onAddStop) {
                  onAddStop(result.coordinate, result.label);
                  onClose();
                  return;
                }
                onResultPress(result.coordinate);
                onClose();
              }}
              style={styles.searchResultRow}
            >
              <Icon name="MapPin" size={16} color={colors.primary} />
              <Text style={styles.searchResultText}>{result.label}</Text>
            </TouchableOpacity>
          ))}
          {loading && (
            <Text style={styles.searchStatus}>Searching places…</Text>
          )}
          {complete && !error && results.length === 0 && (
            <Text style={styles.searchStatus}>No places found.</Text>
          )}
          {!!error && (
            <View style={styles.searchFeedback}>
              <Text style={styles.searchStatus}>{error}</Text>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={retry}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: spacing[4],
    left: spacing[4],
    right: spacing[8] + spacing[8],
    zIndex: 30,
  },
  searchContainer: { position: "relative", flexDirection: "row", alignItems: "center", gap: spacing[2] },
  searchWrapper: { position: "relative", flex: 1 },
  searchInput: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.full,
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 6px 2px rgba(0, 0, 0, 0.15)",
    color: colors.foreground,
    fontSize: fontSizes.base,
    paddingHorizontal: spacing[4],
    paddingRight: spacing[8],
    paddingVertical: spacing[3],
    height: 56,
  },
  pinInside: {
    position: "absolute",
    right: spacing[2],
    top: spacing[1],
    bottom: spacing[1],
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  closeSearch: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  searchResults: {
    position: "absolute",
    top: spacing[4] + 60,
    left: 0,
    right: 0,
    maxHeight: 300,
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
    zIndex: 35,
  },
  searchResultsContent: { paddingVertical: spacing[2] },
  searchResultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchResultText: {
    color: colors.foreground,
    fontSize: fontSizes.base,
    marginLeft: spacing[3],
    flex: 1,
  },
  searchStatus: {
    color: colors.mutedForeground,
    fontSize: fontSizes.sm,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  searchFeedback: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: spacing[2],
  },
  retryButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  retryText: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
});
