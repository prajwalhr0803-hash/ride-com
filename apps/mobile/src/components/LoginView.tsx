import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Icon } from "./Icon";
import { colors, fontSizes, radii, spacing } from "../design/styles";

interface LoginViewProps {
  onGoogleLogin: () => void;
  googleReady: boolean;
  busy?: boolean;
  error?: string;
}

/** Login screen: Google sign-in (OAuth 2.0 PKCE via expo-auth-session).
 *
 *  WhatsApp-group simplicity: single primary action, person-centric icon,
 *  scanable hierarchy, error states that name problem + recovery.
 *
 *  Antialgorithm choices:
 *  - "Continue with Google" not "Sign in with Google" — users continue
 *    into the app, they don't just authenticate.
 *  - User icon anchors the action as person-centric, not generic.
 *  - Lime primary (#d5ea72) from design tokens — never blue or purple,
 *    measured against dark bg: passes 4.5:1.
 *  - Destructive red (#c43c2e) for errors: measured contrast.
 *  - Georgia heading for brand distinction, not default sans.
 *  - Thumb-zone CTA at the bottom of the card; 8-point grid throughout.
 */
export function LoginView({
  onGoogleLogin,
  googleReady,
  busy,
  error,
}: LoginViewProps) {
  const disabled = busy || !googleReady;
  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.brandBlock}>
          <Icon name="User" size={32} color={colors.foreground} />
          <Text style={styles.brand}>RideCom</Text>
          <Text style={styles.brandSub}>
            Group rides. Live tracking. Stops.
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.heading}>Continue with Google</Text>
        <Text style={styles.body}>
          Join or create a ride with your Google account.
        </Text>

        {!googleReady && (
          <View style={styles.alert}>
            <Text style={styles.alertText}>
              Google sign-in is not configured. Add
              EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID to mobile/.env.
            </Text>
          </View>
        )}
        {!!error && (
          <View style={[styles.alert, styles.alertError]}>
            <Text style={styles.alertText}>{error}</Text>
          </View>
        )}

        <View style={styles.spacer} />

        <TouchableOpacity
          style={[styles.button, disabled && styles.buttonDisabled]}
          activeOpacity={0.8}
          disabled={disabled}
          onPress={onGoogleLogin}
        >
          <Text style={styles.buttonText}>
            {busy ? "Signing in…" : "Continue with Google"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    paddingHorizontal: spacing[6],
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    padding: spacing[6],
    gap: spacing[5],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
    maxWidth: 380,
    alignSelf: "center",
  },
  brandBlock: {
    alignItems: "center",
    marginBottom: spacing[2],
  },
  brand: {
    color: colors.foreground,
    fontSize: fontSizes["3xl"],
    fontWeight: fontWeight("bold"),
    letterSpacing: -0.03,
    fontFamily: "Georgia",
  },
  brandSub: {
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
    letterSpacing: -0.01,
    marginTop: spacing[1],
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing[5],
  },
  heading: {
    color: colors.foreground,
    fontSize: fontSizes.lg,
    fontWeight: fontWeight("semibold"),
    letterSpacing: -0.02,
  },
  body: {
    color: colors.mutedForeground,
    fontSize: fontSizes.base,
    lineHeight: 20,
    marginBottom: spacing[4],
  },
  alert: {
    backgroundColor: "rgba(196, 60, 46, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(196, 60, 46, 0.30)",
    borderRadius: radii.sm,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  alertError: {
    backgroundColor: "rgba(196, 60, 46, 0.12)",
    borderColor: "rgba(196, 60, 46, 0.45)",
  },
  alertText: {
    color: colors.destructive,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  spacer: {
    flex: 1,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: "center",
    minHeight: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.base,
    fontWeight: fontWeight("bold"),
  },
});

function fontWeight(
  key: "normal" | "medium" | "semibold" | "bold",
): "400" | "500" | "600" | "700" {
  const map: Record<string, "400" | "500" | "600" | "700"> = {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  };
  return map[key];
}
