import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { BrandMark } from "./BrandMark";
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
 *  GM3 replication (UI_REFERENCE.md): dark surface, primary-container
 *  brand tile, Roboto typescale, pill CTA at the bottom of the card.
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
          <BrandMark size={56} />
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
    borderRadius: radii.xl,
    padding: spacing[6],
    gap: spacing[5],
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
    maxWidth: 380,
    alignSelf: "center",
    width: "100%",
  },
  brandBlock: {
    alignItems: "center",
    marginBottom: spacing[2],
  },
  brand: {
    color: colors.foreground,
    fontSize: fontSizes["2xl"],
    fontWeight: fontWeight("medium"),
    letterSpacing: -0.01,
    marginTop: spacing[3],
  },
  brandSub: {
    color: colors.mutedForeground,
    fontSize: fontSizes.sm,
    lineHeight: 20,
    marginTop: spacing[1],
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing[5],
  },
  heading: {
    color: colors.foreground,
    fontSize: fontSizes.xl,
    fontWeight: fontWeight("normal"),
    lineHeight: 28,
  },
  body: {
    color: colors.mutedForeground,
    fontSize: fontSizes.base,
    lineHeight: 24,
    marginBottom: spacing[4],
  },
  alert: {
    backgroundColor: colors.errorContainer,
    borderRadius: radii.md,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  alertError: {
    backgroundColor: colors.errorContainer,
  },
  alertText: {
    color: colors.onErrorContainer,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  spacer: {
    flex: 1,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15)",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.base,
    fontWeight: fontWeight("semibold"),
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
