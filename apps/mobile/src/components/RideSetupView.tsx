import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { User, Key, MapPin } from "lucide-react";

interface RideSetupViewProps {
  userName: string;
  onCreateRide: (joinCode: string) => void;
  onJoinRide: (rideId: string) => void;
  busy?: boolean;
  error?: string;
}

/** Ride setup screen: create a ride (become lead) or join one by id.
 *
 *  Antialgorithm choices:
 *  - User icon for signed-in person — person-centric, not generic text.
 *  - Key icon for join code — security/access concept, not generic input.
 *  - MapPin icon for ride ID — location/ride concept, not generic input.
 *  - Cobalt primary for Create (primary action), outline for Join
 *    (secondary action) — one primary per section rule.
 *  - Georgia heading for brand distinction.
 */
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
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <User size={24} strokeWidth={2} color="#f4f5f7" />
          <Text style={styles.title}>RideCom</Text>
        </View>
        <Text style={styles.hint}>{`Signed in as ${userName}`}</Text>

        <View style={styles.inputGroup}>
          <Key size={16} strokeWidth={2} color="#a6adb5" />
          <TextInput
            style={styles.input}
            value={joinCode}
            onChangeText={setJoinCode}
            placeholder="e.g. ABCD-1234"
            placeholderTextColor="#a6adb5"
            autoCapitalize="characters"
          />
        </View>
        <TouchableOpacity
          style={[
            styles.button,
            styles.buttonPrimary,
            styles.buttonPressed,
            (busy || joinCode.trim() === "") && styles.buttonDisabled,
          ]}
          activeOpacity={0.8}
          disabled={busy || joinCode.trim() === ""}
          onPress={() => onCreateRide(joinCode.trim())}
        >
          <Text style={styles.buttonText}>Create ride</Text>
        </TouchableOpacity>

        <View style={styles.inputGroup}>
          <MapPin size={16} strokeWidth={2} color="#a6adb5" />
          <TextInput
            style={styles.input}
            value={rideId}
            onChangeText={setRideId}
            placeholder="e.g. ride-9f2a"
            placeholderTextColor="#a6adb5"
            autoCapitalize="none"
          />
        </View>
        <TouchableOpacity
          style={[
            styles.button,
            styles.buttonSecondary,
            styles.buttonPressed,
            (busy || rideId.trim() === "") && styles.buttonDisabled,
          ]}
          activeOpacity={0.8}
          disabled={busy || rideId.trim() === ""}
          onPress={() => onJoinRide(rideId.trim())}
        >
          <Text style={styles.buttonTextSecondary}>Join ride</Text>
        </TouchableOpacity>
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0e1013",
    justifyContent: "center",
    padding: 24,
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
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    color: "#f4f5f7",
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.02,
    fontFamily: "Georgia",
  },
  hint: {
    color: "#a6adb5",
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  label: {
    color: "#a6adb5",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(244, 245, 247, 0.26)",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 10,
    color: "#f4f5f7",
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    minHeight: 52,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  buttonPrimary: {
    backgroundColor: "#2438e0",
  },
  buttonSecondary: {
    backgroundColor: "#22262e",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
  },
  buttonPressed: {
    transform: [{ scale: 0.96 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#131519",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonTextSecondary: {
    color: "#a6adb5",
    fontSize: 16,
    fontWeight: "700",
  },
  error: {
    color: "#ff7a59",
    fontSize: 13,
  },
});
