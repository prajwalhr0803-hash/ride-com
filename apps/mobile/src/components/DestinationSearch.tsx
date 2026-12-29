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
  stopName?: string;
  onStopNameChange?: (name: string) => void;
}

/** One unified place-picking card for BOTH destination search and adding
 *  stops (Google Maps pattern). In stop mode an optional "Stop name"
 *  field appears as a subordinate inset row under the search field;
 *  picking a result (or long-pressing the map, handled by RideMap)
 *  uses that name as the stop label.
 *
 *  make-interfaces-feel-better layout decisions:
 *  - Concentric radii: card 28 = padding 12 + inner field 16.
 *  - Elevation via layered boxShadow; no borders except result dividers
 *    (structural separators, kept).
 *  - 44px minimum hit areas on pin toggle, close, and result rows.
 *  - Pin toggle recolors per state (primary -> primaryContainer fill,
 *    MapPin -> Close) with a static selected cue, never motion alone.
 *  - Tabular numbers not needed here; placeholder is a format hint,
 *    the stop-name label sits above its field only when stop mode is on. */
export function DestinationSearch({
  accessToken,
  query,
  onQueryChange,
  onResultPress,
  onAddStop,
  onClose,
  stopMode = false,
  onToggleStopMode,
  stopName = "",
  onStopNameChange,
}: DestinationSearchProps) {
  const { results, loading, complete, error, retry } = usePlaceSearch(accessToken, query);

  return (
    <View style={[styles.root, { top: spacing[2] }]}>
      <View style={styles.card}>
        <View style={styles.searchRow}>
          <View style={styles.leadingIcon}>
            <Icon name="Search" size={20} color={colors.mutedForeground} />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder={stopMode ? "Search stops…" : "Search destination…"}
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
            accessibilityState={{ selected: stopMode }}
            onPress={onToggleStopMode}
            style={[styles.iconButton, stopMode && styles.pinActive]}
            activeOpacity={0.7}
          >
            <Icon
              name={stopMode ? "Close" : "MapPin"}
              size={20}
              color={stopMode ? colors.onPrimaryContainer : colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={onClose}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Icon name="Close" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {stopMode && (
          <View style={styles.stopNameField}>
            <View style={styles.leadingIcon}>
              <Icon name="Tag" size={18} color={colors.mutedForeground} />
            </View>
            <TextInput
              style={styles.stopNameInput}
              placeholder="Stop name (optional)"
              value={stopName}
              onChangeText={onStopNameChange}
              placeholderTextColor={colors.mutedForeground}
              autoCorrect={false}
              returnKeyType="done"
            />
          </View>
        )}

        {!!query.trim() && (
          <ScrollView
            style={styles.searchResults}
            contentContainerStyle={styles.searchResultsContent}
            keyboardShouldPersistTaps="handled"
          >
            {results.map((result) => (
              <TouchableOpacity
                key={`${result.label}-${result.coordinate.join(",")}`}
                accessibilityRole="button"
                accessibilityLabel={`Go to ${result.label}`}
                onPress={() => {
                  if (onAddStop) {
                    onAddStop(result.coordinate, stopName.trim() || result.label);
                    onClose();
                    return;
                  }
                  onResultPress(result.coordinate);
                  onClose();
                }}
                style={styles.searchResultRow}
                activeOpacity={0.7}
              >
                <Icon name="MapPin" size={18} color={colors.primary} />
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
                  activeOpacity={0.7}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}
      </View>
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing[3],
    gap: spacing[2],
    boxShadow: "0 4px 8px 3px rgba(60, 64, 67, 0.15), 0 1px 3px rgba(60, 64, 67, 0.3)",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.input,
    borderRadius: 16,
    paddingRight: spacing[1],
  },
  leadingIcon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  searchInput: {
    flex: 1,
    color: colors.foreground,
    fontSize: fontSizes.base,
    paddingVertical: spacing[3],
  },
  iconButton: { width: 44, height: 44, borderRadius: radii.full, alignItems: "center", justifyContent: "center" },
  pinActive: { backgroundColor: colors.primaryContainer },
  stopNameField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary,
    borderRadius: 16,
    paddingRight: spacing[3],
  },
  stopNameInput: {
    flex: 1,
    color: colors.foreground,
    fontSize: fontSizes.base,
    paddingVertical: spacing[3],
  },
  searchResults: { maxHeight: 300 },
  searchResultsContent: { paddingVertical: spacing[1] },
  searchResultRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    paddingHorizontal: spacing[3],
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
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
  },
  searchFeedback: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: spacing[2],
  },
  retryButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  retryText: {
    color: colors.primary,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
});
