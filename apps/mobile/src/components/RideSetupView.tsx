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
      <TextInput
        style={styles.input}
        value={joinCode}
        onChangeText={setJoinCode}
        placeholder="New ride join code"
        placeholderTextColor="#737373"
        autoCapitalize="characters"
      />
      <TouchableOpacity
        style={styles.button}
        disabled={busy || joinCode.trim() === ""}
        onPress={() => onCreateRide(joinCode.trim())}
      >
        <Text style={styles.buttonText}>Create ride</Text>
      </TouchableOpacity>
      <TextInput
        style={styles.input}
        value={rideId}
        onChangeText={setRideId}
        placeholder="Ride ID to join"
        placeholderTextColor="#737373"
        autoCapitalize="none"
      />
      <TouchableOpacity
        style={styles.button}
        disabled={busy || rideId.trim() === ""}
        onPress={() => onJoinRide(rideId.trim())}
      >
        <Text style={styles.buttonText}>Join ride</Text>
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
