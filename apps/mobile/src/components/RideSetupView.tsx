import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";
import { RideModeTabs, type RideMode } from "./RideModeTabs";

interface RideSetupViewProps {
  userName: string;
  onCreateRide: (joinCode: string) => void;
  onJoinRide: (rideId: string) => void;
  busy?: boolean;
  error?: string;
}

/** Focus the setup screen on one clear ride action at a time. */
export function RideSetupView({
  userName,
  onCreateRide,
  onJoinRide,
  busy = false,
  error = "",
}: RideSetupViewProps) {
  const [mode, setMode] = useState<RideMode>("create");
  const [createCode, setCreateCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const code = mode === "create" ? createCode : joinCode;
  const disabled = busy || code.trim().length === 0;

  const submit = () => {
    if (disabled) return;
    if (mode === "create") onCreateRide(createCode.trim());
    else onJoinRide(joinCode.trim());
  };

  return (
    <ScrollView
      style={styles.root}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <View style={styles.identity}>
        <View style={styles.brandLine}>
          <View style={styles.brandMark}>
            <Icon name="Route" size={19} color={colors.primaryForeground} />
          </View>
          <Text style={styles.brand}>RIDECOM</Text>
        </View>
        <Text style={styles.signedIn}>{`Signed in as ${userName}`}</Text>
      </View>

      <View style={styles.intro}>
        <Text style={styles.eyebrow}>RIDE TOGETHER</Text>
        <Text style={styles.title}>Good roads are better shared.</Text>
        <Text style={styles.subtitle}>
          Start a ride for your crew, or join one already underway.
        </Text>
      </View>

      <View style={styles.form}>
        <RideModeTabs mode={mode} onModeChange={setMode} />

        <Text style={styles.fieldLabel}>
          {mode === "create" ? "Choose an invite code" : "Enter your invite code"}
        </Text>
        <View style={styles.inputRow}>
          <Icon name="Key" size={19} color={colors.mutedForeground} />
          <TextInput
            accessibilityLabel={mode === "create" ? "Choose an invite code" : "Enter your invite code"}
            style={styles.input}
            value={code}
            onChangeText={mode === "create" ? setCreateCode : setJoinCode}
            placeholder={mode === "create" ? "e.g. HIGHLAND-24" : "e.g. HIGHLAND-24"}
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={submit}
          />
        </View>
        <Text style={styles.helper}>
          {mode === "create"
            ? "Share this code with everyone joining your ride."
            : "Ask your ride lead for the group’s invite code."}
        </Text>

        {!!error && (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, busy }}
          disabled={disabled}
          onPress={submit}
          style={[styles.submit, disabled && styles.submitDisabled]}
        >
          <Text style={styles.submitText}>
            {busy ? "One moment…" : mode === "create" ? "Create ride" : "Join ride"}
          </Text>
          {!busy && <Icon name="ChevronRight" size={18} color={colors.primaryForeground} />}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[8],
    gap: spacing[8],
  },
  identity: { gap: spacing[3] },
  brandLine: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
    letterSpacing: 2.2,
  },
  signedIn: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  intro: { gap: spacing[3], maxWidth: 480 },
  eyebrow: {
    color: colors.primary,
    fontSize: fontSizes.xs,
    fontWeight: "700",
    letterSpacing: 1.8,
  },
  title: {
    color: colors.foreground,
    fontSize: fontSizes["4xl"],
    fontWeight: "700",
    letterSpacing: -1.1,
    lineHeight: 42,
  },
  subtitle: {
    color: colors.mutedForeground,
    fontSize: fontSizes.base,
    lineHeight: 24,
    maxWidth: 360,
  },
  form: {
    gap: spacing[3],
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  fieldLabel: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
    paddingTop: spacing[2],
  },
  inputRow: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.input,
  },
  input: {
    flex: 1,
    minHeight: 54,
    color: colors.foreground,
    fontSize: fontSizes.base,
  },
  helper: {
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
    lineHeight: 18,
  },
  error: {
    color: colors.destructiveForeground,
    backgroundColor: colors.destructive,
    borderRadius: radii.sm,
    padding: spacing[3],
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  submit: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    marginTop: spacing[2],
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
  },
  submitDisabled: { opacity: 0.42 },
  submitText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.base,
    fontWeight: "700",
  },
});
