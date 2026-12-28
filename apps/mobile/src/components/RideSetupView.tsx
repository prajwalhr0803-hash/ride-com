import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

/** Props for the ride setup view. */
interface RideSetupViewProps {
  /** Display name of the signed-in rider. */
  userName: string;
  /** Create a new ride with this join code. */
  onCreateRide: (joinCode: string) => void;
  /** Join an existing ride by ride id. */
  onJoinRide: (rideId: string) => void;
  busy?: boolean;
  error?: string;
}

/** Ride setup screen: create a ride (become lead) or join one by id. */
export function RideSetupView({
  userName,
  onCreateRide,
  onJoinRide,
  busy,
  error,
}: RideSetupViewProps) {
  const [joinCode, setJoinCode] = useState("");
  const [rideId, setRideId] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>RideCom</Text>
      <Text style={styles.hint}>{`Signed in as ${userName}`}</Text>
      <Text style={styles.label}>New ride join code</Text>
      <TextInput
        style={styles.input}
        value={joinCode}
        onChangeText={setJoinCode}
        placeholder="e.g. ABCD-1234"
        placeholderTextColor="#9ca3af"
        autoCapitalize="characters"
      />
      <TouchableOpacity
        style={[
          styles.button,
          styles.buttonPrimary,
          (busy || joinCode.trim() === "") && styles.buttonDisabled,
        ]}
        disabled={busy || joinCode.trim() === ""}
        onPress={() => onCreateRide(joinCode.trim())}
      >
        <Text style={styles.buttonText}>Create ride</Text>
      </TouchableOpacity>
      <Text style={styles.label}>Ride ID to join</Text>
      <TextInput
        style={styles.input}
        value={rideId}
        onChangeText={setRideId}
        placeholder="e.g. ride-9f2a"
        placeholderTextColor="#9ca3af"
        autoCapitalize="none"
      />
      <TouchableOpacity
        style={[
          styles.button,
          styles.buttonSecondary,
          (busy || rideId.trim() === "") && styles.buttonDisabled,
        ]}
        disabled={busy || rideId.trim() === ""}
        onPress={() => onJoinRide(rideId.trim())}
      >
        <Text style={styles.buttonTextSecondary}>Join ride</Text>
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
  label: { color: "#a3a3a3", fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: "#171717",
    color: "#fafafa",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  button: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    minHeight: 44,
    opacity: 1,
  },
  buttonPrimary: {
    backgroundColor: "#2563eb",
  },
  buttonSecondary: {
    backgroundColor: "#171717",
    borderWidth: 1,
    borderColor: "#333333",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  buttonTextSecondary: { color: "#a3a3a3", fontSize: 16, fontWeight: "600" },
});
