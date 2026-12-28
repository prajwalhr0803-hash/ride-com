import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

/** Props for the login view. */
interface LoginViewProps {
  /** Called with the Google ID token the rider pastes (dev login shortcut). */
  onLogin: (idToken: string) => void;
  busy?: boolean;
  error?: string;
}

// shortcut: token-entry login until the native Google Sign-In button lands
// (needs the project's Google OAuth client ids + a native rebuild).
/** Dev login screen: paste a Google ID token to get a session. */
export function LoginView({ onLogin, busy, error }: LoginViewProps) {
  const [idToken, setIdToken] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RideCom</Text>
      <Text style={styles.hint}>
        Sign in with Google (dev: paste an ID token).
      </Text>
      <TextInput
        style={styles.input}
        value={idToken}
        onChangeText={setIdToken}
        placeholder="Google ID token"
        placeholderTextColor="#737373"
        autoCapitalize="none"
        secureTextEntry
      />
      <TouchableOpacity
        style={styles.button}
        disabled={busy || idToken.trim() === ""}
        onPress={() => onLogin(idToken.trim())}
      >
        <Text style={styles.buttonText}>{busy ? "Signing in…" : "Sign in"}</Text>
      </TouchableOpacity>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a0a", padding: 16, gap: 12 },
  title: { color: "#fafafa", fontSize: 24, fontWeight: "600" },
  hint: { color: "#a3a3a3", fontSize: 14 },
  error: { color: "#f87171", fontSize: 14 },
  input: {
    backgroundColor: "#171717",
    color: "#fafafa",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
