/** Stops list sheet. Each stop shows its letter (A, B, C…) and can be
 *  reordered with the up/down arrows. Adding a stop hands off to the
 *  unified search card on the map (DestinationSearch in stop mode). */

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../design/styles";
import { Icon } from "./Icon";
import { stopColor } from "../route/route";
import { stopListPanelStyles } from "./StopListPanel.styles";

export interface RouteStopItem {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: string;
  order: number;
  letter?: string;
}

interface StopListPanelProps {
  stops: RouteStopItem[];
  onSelectStop: (stop: RouteStopItem) => void;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onRequestAddStop?: () => void;
  onClose?: () => void;
  error?: string;
  maxStops?: number;
}

export function StopListPanel({
  stops,
  onSelectStop,
  onMoveStop,
  onRequestAddStop,
  onClose,
  error,
  maxStops = 8,
}: StopListPanelProps) {
  const styles = StyleSheet.create(stopListPanelStyles);
  const atLimit = stops.length >= maxStops;

  return (
    <ScrollView
      style={styles.panel}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.inner}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.panelTitle}>Route stops</Text>
            <Text style={styles.countBadge}>
              {stops.length}/{maxStops}
            </Text>
          </View>
          {onClose && (
            <TouchableOpacity style={styles.closeButton} onPress={onClose} accessibilityLabel="Close stops">
              <Icon name="Close" size={20} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {stops.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No stops yet</Text>
            <Text style={styles.emptyBody}>
              Add a stop from the search bar on the map.
            </Text>
          </View>
        ) : (
          stops.map((stop, index) => (
            <View key={stop.id} style={styles.stopRowContainer}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`Stop ${stop.letter ?? stop.order + 1}: ${stop.label}`}
                onPress={() => onSelectStop(stop)}
                style={styles.stopRow}
                activeOpacity={0.7}
              >
                <View style={[styles.stopIcon, { backgroundColor: stopColor(stop.type) }]}>
                  <Text style={styles.letterBadge}>{stop.letter ?? String.fromCharCode(65 + index)}</Text>
                </View>
                <View style={styles.stopInfo}>
                  <Text style={styles.stopType}>{stop.label}</Text>
                  <Text style={styles.stopCoords}>
                    {`${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`}
                  </Text>
                </View>
                <View style={styles.reorder}>
                  {index > 0 && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${stop.label} up`}
                      onPress={() => onMoveStop(index, index - 1)}
                      style={styles.reorderButton}
                      activeOpacity={0.7}
                    >
                      <Icon name="ArrowUp" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  )}
                  {index < stops.length - 1 && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${stop.label} down`}
                      onPress={() => onMoveStop(index, index + 1)}
                      style={styles.reorderButton}
                      activeOpacity={0.7}
                    >
                      <Icon name="ArrowDown" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  )}
                </View>
                <Icon name="ChevronRight" size={14} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={styles.divider} />

        <TouchableOpacity
          style={[styles.button, atLimit && styles.buttonDisabled]}
          activeOpacity={0.7}
          accessibilityLabel="Add a stop"
          onPress={atLimit ? undefined : onRequestAddStop}
          disabled={atLimit}
        >
          <Icon name="MapPin" size={18} color={colors.primaryForeground} />
          <Text style={[styles.buttonText, atLimit && styles.buttonTextDisabled]}>
            {atLimit ? "Stop limit reached" : "Add a stop"}
          </Text>
        </TouchableOpacity>
        {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
      </ScrollView>
  );
}
