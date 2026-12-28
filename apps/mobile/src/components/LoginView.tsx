import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

/** Props for the login view. */
interface LoginViewProps {
  /** Start the Google sign-in flow. */
  onGoogleLogin: () => void;
  /** True once the Google client id is configured and the flow is ready. */
  googleReady: boolean;
  busy?: boolean;
  error?: string;
}

/** Login screen: Google sign-in (OAuth 2.0 PKCE via expo-auth-session). */
export function LoginView({
  onGoogleLogin,
  googleReady,
  busy,
  error,
}: LoginViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>RideCom</Text>
      <Text style={styles.hint}>Sign in with Google to join a ride.</Text>
      <TouchableOpacity
        style={[styles.button, (busy || !googleReady) && styles.buttonDisabled]}
        disabled={busy || !googleReady}
        onPress={onGoogleLogin}
      >
        <Text style={styles.buttonText}>
          {busy ? "Signing in…" : "Sign in with Google"}
        </Text>
      </TouchableOpacity>
      {!googleReady && (
        <Text style={styles.error}>
          Google sign-in is not configured for this platform. Add its client ID to the mobile .env file.
        </Text>
      )}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a0a", padding: 16, gap: 12 },
  title: { color: "#fafafa", fontSize: 24, fontWeight: "600" },
  hint: { color: "#a3a3a3", fontSize: 14 },
  error: { color: "#f87171", fontSize: 14 },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    minHeight: 44,
    opacity: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
