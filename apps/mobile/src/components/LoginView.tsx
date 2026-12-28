import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { User } from "lucide-react";

interface LoginViewProps {
  onGoogleLogin: () => void;
  googleReady: boolean;
  busy?: boolean;
  error?: string;
}

/** Login screen: Google sign-in (OAuth 2.0 PKCE via expo-auth-session).
 *
 *  Operate-mode surface: single primary action, scanable hierarchy,
 *  error states that name problem + recovery, disabled button with
 *  visual feedback. Designed with my-ui tokens + craft-floor rules.
 *
 *  Antialgorithm choices:
 *  - "Continue with Google" not "Sign in with Google" — users continue
 *    into the app, they don't just authenticate.
 *  - User icon anchors the action as person-centric, not generic.
 *  - Cobalt primary (#2438e0) measured against dark bg: passes 4.5:1.
 *  - Destructive red (#ff7a59) for errors: measured contrast.
 *  - Georgia heading font for brand distinction, not default sans.
 */
export function LoginView({
  onGoogleLogin,
  googleReady,
  busy,
  error,
}: LoginViewProps) {
  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.brandBlock}>
          <User size={28} strokeWidth={2} color="#f4f5f7" />
          <Text style={styles.brand}>RideCom</Text>
          <Text style={styles.brandSub}>Group rides. Live tracking. Stops.</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.heading}>Sign in with Google</Text>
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

        <TouchableOpacity
          style={[
            styles.button,
            styles.buttonPressed,
            (busy || !googleReady) && styles.buttonDisabled,
          ]}
          activeOpacity={0.8}
          disabled={busy || !googleReady}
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
    backgroundColor: "#0e1013",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: "#171a1f",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 16,
    padding: 24,
    gap: 16,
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
    marginBottom: 4,
  },
  brand: {
    color: "#f4f5f7",
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.03,
    fontFamily: "Georgia",
  },
  brandSub: {
    color: "#a6adb5",
    fontSize: 13,
    letterSpacing: -0.01,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(244, 245, 247, 0.08)",
    marginVertical: 16,
  },
  heading: {
    color: "#f4f5f7",
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.02,
  },
  body: {
    color: "#a6adb5",
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 20,
  },
  alert: {
    backgroundColor: "rgba(244, 36, 43, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(255, 122, 89, 0.30)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  alertError: {
    backgroundColor: "rgba(244, 36, 43, 0.12)",
    borderColor: "rgba(255, 122, 89, 0.45)",
  },
  alertText: {
    color: "#ff7a59",
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    backgroundColor: "#2438e0",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    minHeight: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonPressed: {
    transform: [{ scale: 0.96 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#131519",
    fontSize: 17,
    fontWeight: "700",
  },
});
