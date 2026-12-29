/** Profile page: rider profile, emergency contacts, blood group.
 *  Container component - delegates to EmergencyContacts and BloodGroupSelector.
 *  GM3 tonal surfaces and pill actions (see design/tokens.ts). */

import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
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
              <Icon name="User" size={40} color={colors.mutedForeground} />
            )}
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{userName}</Text>
            {email && <Text style={styles.email}>{email}</Text>}
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={onLogout}>
            <Icon name="LogOut" size={20} color={colors.destructiveForeground} />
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
    backgroundColor: colors.background,
    padding: spacing[4],
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing[5],
    gap: spacing[4],
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    marginBottom: spacing[1],
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  info: {
    flex: 1,
  },
  name: {
    color: colors.foreground,
    fontSize: fontSizes.xl,
    fontWeight: "600",
    letterSpacing: -0.01,
  },
  email: {
    color: colors.mutedForeground,
    fontSize: fontSizes.sm,
    marginTop: spacing[1],
  },
  editBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.destructive,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing[4],
  },
  logoutBtn: {
    backgroundColor: colors.destructive,
    borderRadius: radii.full,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
    marginTop: spacing[2],
  },
  logoutBtnText: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.base,
    fontWeight: "600",
  },
});
