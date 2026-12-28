/** Profile page: rider profile, emergency contacts, blood group.
 *  Container component - delegates to EmergencyContacts and BloodGroupSelector.
 */

import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Icon } from "./Icon";

import ImageSource from "./ImageSource";
import { EmergencyContacts } from "./EmergencyContacts";
import { BloodGroupSelector } from "./BloodGroupSelector";

interface ProfileViewProps {
  userName: string;
  email: string | null;
  pictureUrl: string | null;
  bloodGroup: string | null;
  onSaveProfile: (updates: { bloodGroup?: string }) => void;
  onLogout: () => void;
}

export function ProfileView({
  userName,
  email,
  pictureUrl,
  bloodGroup,
  onSaveProfile,
  onLogout,
}: ProfileViewProps) {
  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.avatarWrap}>
            {pictureUrl ? (
              <ImageSource uri={pictureUrl} />
            ) : (
              <Icon name="User" size={40} color="#a6adb5" />
            )}
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{userName}</Text>
            {email && <Text style={styles.email}>{email}</Text>}
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={onLogout}>
            <Icon name="LogOut" size={20} color="#ff7a59" />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        <EmergencyContacts
          contacts={[]}
          onLoadContacts={() => {}}
        />

        <BloodGroupSelector
          bloodGroup={bloodGroup}
          onSaveProfile={onSaveProfile}
        />

        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0e1013",
    padding: 16,
  },
  card: {
    backgroundColor: "#171a1f",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 16,
    padding: 20,
    gap: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 6,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#22262e",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#2438e0",
  },
  info: {
    flex: 1,
  },
  name: {
    color: "#f4f5f7",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.02,
  },
  email: {
    color: "#a6adb5",
    fontSize: 14,
    marginTop: 2,
  },
  editBtn: {
    padding: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(244, 245, 247, 0.08)",
    marginVertical: 16,
  },
  logoutBtn: {
    backgroundColor: "#c22e12",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    minHeight: 52,
    marginTop: 8,
  },
  logoutBtnText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
