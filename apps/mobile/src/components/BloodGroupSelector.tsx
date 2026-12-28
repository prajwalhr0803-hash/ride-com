/** Blood group selector section of the profile page.
 *  Shows chips for each blood group and a save button.
 */

import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { saveBloodGroup } from "../auth/sessionStore";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

interface BloodGroupSelectorProps {
  bloodGroup: string | null;
  onSaveProfile: (updates: { bloodGroup?: string }) => void;
}

export function BloodGroupSelector({
  bloodGroup,
  onSaveProfile,
}: BloodGroupSelectorProps) {
  const [bloodGroupInput, setBloodGroupInput] = useState(bloodGroup ?? "");

  function handleSaveBloodGroup() {
    const bg = bloodGroupInput.trim().toUpperCase();
    if (!BLOOD_GROUPS.includes(bg)) return;
    saveBloodGroup(bg);
    onSaveProfile({ bloodGroup: bg });
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Blood Group</Text>
      <View style={styles.bloodGroupRow}>
        {BLOOD_GROUPS.map((bg) => (
          <TouchableOpacity
            key={bg}
            style={[
              styles.bloodGroupChip,
              bloodGroupInput === bg && styles.bloodGroupChipSelected,
            ]}
            onPress={() => setBloodGroupInput(bg)}
          >
            <Text
              style={[
                styles.bloodGroupText,
                bloodGroupInput === bg && styles.bloodGroupTextSelected,
              ]}
            >
              {bg}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.saveBtn} onPress={handleSaveBloodGroup}>
        <Text style={styles.saveBtnText}>Save Blood Group</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: "#f4f5f7",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  bloodGroupRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  bloodGroupChip: {
    backgroundColor: "rgba(244, 245, 247, 0.26)",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  bloodGroupChipSelected: {
    backgroundColor: "#2438e0",
    borderColor: "#2438e0",
  },
  bloodGroupText: {
    color: "#a6adb5",
    fontSize: 13,
    fontWeight: "600",
  },
  bloodGroupTextSelected: {
    color: "#ffffff",
  },
  saveBtn: {
    backgroundColor: "#2438e0",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    minHeight: 52,
  },
  saveBtnText: {
    color: "#131519",
    fontSize: 16,
    fontWeight: "700",
  },
});
