import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../design/styles";
import { Icon, type IconName } from "./Icon";
import { stopIconName, stopColor } from "../route/route";
import { stopListPanelStyles } from "./StopListPanel.styles";

export interface RouteStopItem {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: string;
  order: number;
}

interface StopListPanelProps {
  stops: RouteStopItem[];
  latestFix: { lat: number; lng: number } | null;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  onSelectStop: (stop: RouteStopItem) => void;
  onClose?: () => void;
  busy?: boolean;
  error?: string;
}

const ICON_NAMES: Record<string, IconName> = {
  fuel: "Fuel",
  wine: "Wine",
  bed: "Bed",
  map: "MapPin",
};

function StopIcon({ type }: { type: string }) {
  const name = ICON_NAMES[stopIconName(type)] ?? "MapPin";
  return <Icon name={name} size={14} color={colors.destructiveForeground} />;
}

export function StopListPanel({
  stops,
  latestFix,
  onAddStop,
  onSelectStop,
  onClose,
  busy,
  error,
}: StopListPanelProps) {
  const [type, setType] = useState("fuel");
  const [search, setSearch] = useState("");

  const styles = StyleSheet.create(stopListPanelStyles);
  const filtered = stops.filter((s) =>
    search === "" || s.label.toLowerCase().includes(search.toLowerCase()) || s.type.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <ScrollView
      style={styles.panel}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      {onClose && (
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Icon name="Close" size={20} color={colors.mutedForeground} />
        </TouchableOpacity>
      )}
      <View style={styles.headerRow}>
        <Text style={styles.panelTitle}>Route</Text>
        <Text style={styles.countBadge}>{filtered.length} stops</Text>
      </View>
      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Search stops…"
        placeholderTextColor="#a6adb5"
        autoCapitalize="none"
      />
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No stops yet</Text>
          <Text style={styles.emptyBody}>
            Add a stop at your current location.
          </Text>
        </View>
      ) : (
        filtered.map((stop) => (
          <TouchableOpacity
            key={stop.id}
            style={styles.stopRow}
            onPress={() => onSelectStop(stop)}
          >
            <View style={[styles.stopIcon, { backgroundColor: stopColor(stop.type) }]}>
              <StopIcon type={stop.type} />
            </View>
            <View style={styles.stopInfo}>
              <Text style={styles.stopType}>{stop.label}</Text>
              <Text style={styles.stopCoords}>
                {`${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`}
              </Text>
            </View>
            <View style={styles.orderBadge}>
              <Text style={styles.orderBadgeText}>{stop.order + 1}</Text>
            </View>
            <Icon name="ChevronRight" size={14} color="#a6adb5" />
          </TouchableOpacity>
        ))
      )}
      <View style={styles.divider} />
      <Text style={styles.addTitle}>Add stop</Text>
      <TextInput
        style={styles.typeInput}
        value={type}
        onChangeText={setType}
        placeholder="fuel / food / rest"
        placeholderTextColor="#a6adb5"
        autoCapitalize="none"
      />
      <TouchableOpacity
        style={[styles.button, (busy || !latestFix) && styles.buttonDisabled]}
        activeOpacity={0.8}
        disabled={busy || !latestFix}
        onPress={() => {
          if (!latestFix) return;
          onAddStop({ lat: latestFix.lat, lng: latestFix.lng, type });
        }}
      >
        <Text style={styles.buttonText}>
          {busy ? "Adding…" : "Add stop"}
        </Text>
      </TouchableOpacity>
      {!latestFix && (
        <Text style={styles.hint}>Show your location to add a stop.</Text>
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </ScrollView>
  );
}
