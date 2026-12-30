/** One stop row in the route panel: numbered badge, tap to edit inline
 *  (address, due time, priority), move-up, and remove with inline
 *  confirmation. No drawer — everything expands in place. */
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors } from "../design/styles";
import { stopStatusColor, type RouteStop, type StopPriority } from "../route/route";
import { Icon } from "./Icon";
import { routeSearchPanelStyles } from "./RouteSearchPanel.styles";

interface StopWaypointRowProps {
  stop: RouteStop;
  index: number;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onUpdateStop: (id: string, patch: { label: string; due?: string; priority: StopPriority }) => void;
  onDeleteStop: (id: string) => void;
}

export function StopWaypointRow({ stop, index, onMoveStop, onUpdateStop, onDeleteStop }: StopWaypointRowProps) {
  const styles = StyleSheet.create(routeSearchPanelStyles);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [draftLabel, setDraftLabel] = useState("");
  const [draftDue, setDraftDue] = useState("");
  const [draftPriority, setDraftPriority] = useState<StopPriority>("normal");

  const startEdit = () => {
    setDraftLabel(stop.address ?? stop.label);
    setDraftDue(stop.due ?? "");
    setDraftPriority(stop.priority);
    setConfirmingDelete(false);
    setEditing((prev) => !prev);
  };

  return (
    <View>
      <View style={[styles.waypointRow, editing && styles.waypointRowActive]}>
        <View style={[styles.stopBadge, { backgroundColor: stopStatusColor(stop) }]}>
          <Text style={styles.badgeText}>{stop.status === "done" ? "✓" : stop.priority === "urgent" ? "!" : String(index + 1)}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Edit stop ${stop.label}`}
          onPress={startEdit}
          style={styles.rowMain}
          activeOpacity={0.7}
        >
          <Text style={styles.rowTitle} numberOfLines={1}>{stop.label}</Text>
          <Text style={styles.rowSub}>{stop.status === "done" ? "Done" : stop.due ? `Due ${stop.due}` : "Any time"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Move ${stop.label} up`}
          accessibilityState={{ disabled: index === 0 }}
          disabled={index === 0}
          onPress={() => onMoveStop(index, index - 1)}
          style={[styles.iconButton, index === 0 && styles.iconButtonDisabled]}
        >
          <Icon name="ArrowUp" size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Remove ${stop.label}`}
          onPress={() => { setConfirmingDelete(true); setEditing(false); }}
          style={styles.iconButton}
        >
          <Icon name="Close" size={18} color={colors.destructive} />
        </TouchableOpacity>
      </View>

      {editing && (
        <View style={styles.editPanel}>
          <Text style={styles.fieldLabel}>Address</Text>
          <TextInput style={styles.fieldInput} value={draftLabel} onChangeText={setDraftLabel} accessibilityLabel="Stop address" placeholderTextColor={colors.mutedForeground} />
          <Text style={styles.fieldLabel}>Due time</Text>
          <TextInput style={styles.fieldInput} value={draftDue} onChangeText={setDraftDue} accessibilityLabel="Due time" placeholder="Any time (HH:MM)" placeholderTextColor={colors.mutedForeground} />
          <View style={styles.priorityRow}>
            {(["normal", "urgent"] as StopPriority[]).map((priority) => (
              <TouchableOpacity
                key={priority}
                accessibilityRole="button"
                accessibilityState={{ selected: draftPriority === priority }}
                onPress={() => setDraftPriority(priority)}
                style={[styles.priorityButton, draftPriority === priority && styles.priorityActive]}
              >
                <Text style={[styles.priorityText, draftPriority === priority && styles.priorityTextActive]}>
                  {priority === "urgent" ? "Urgent" : "Normal"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.confirmRow}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancel editing" onPress={() => setEditing(false)} style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Save stop"
              onPress={() => {
                onUpdateStop(stop.id, { label: draftLabel.trim(), due: draftDue.trim() || undefined, priority: draftPriority });
                setEditing(false);
              }}
              style={styles.smallButton}
            >
              <Text style={styles.smallButtonText}>Save stop</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {confirmingDelete && (
        <View style={styles.editPanel}>
          <View style={styles.confirmRow}>
            <Text style={styles.confirmText}>Remove this stop?</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Keep stop" onPress={() => setConfirmingDelete(false)} style={styles.smallButton}>
              <Text style={styles.smallButtonText}>Keep</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Delete stop"
              onPress={() => { onDeleteStop(stop.id); setConfirmingDelete(false); }}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
