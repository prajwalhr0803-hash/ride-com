import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { colors } from "../design/styles";
import { Icon } from "./Icon";
import { RideModeTabs, type RideMode } from "./RideModeTabs";
import { rideSetupViewStyles } from "./RideSetupView.styles";

interface RideSetupViewProps {
  userName: string;
  onCreateRide: (joinCode: string) => void;
  onJoinRide: (rideId: string) => void;
  busy?: boolean;
  error?: string;
}

/** Ride setup: create or join a ride, modelled on creating/joining a
 *  WhatsApp group. One clear action at a time, thumb-zone primary CTA,
 *  selection-style inputs, never a blank state.
 *
 *  Antialgorithm choices:
 *  - "Create a ride" / "Join" not generic "Submit" — the verb names
 *    what happens, not the form.
 *  - Key icon anchors the input as access-code-centric, not generic text.
 *  - Lime primary (#d5ea72) from design tokens — never blue or purple.
 *  - Destructive red (#c43c2e) for errors: measured contrast.
 *  - 8-point grid throughout; 44×44pt tap targets; thumb-zone button.
 */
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

  const isCreate = mode === "create";
  const s = rideSetupViewStyles;

  return (
    <ScrollView
      style={s.root}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.content}
    >
      <View style={s.identity}>
        <View style={s.brandLine}>
          <View style={s.brandMark}>
            <Icon name="Route" size={19} color={colors.primaryForeground} />
          </View>
          <Text style={s.brand}>RIDECOM</Text>
        </View>
        <Text style={s.signedIn}>{`Signed in as ${userName}`}</Text>
      </View>

      <View style={s.intro}>
        <Text style={s.eyebrow}>{isCreate ? "CREATE A RIDE" : "JOIN A RIDE"}</Text>
        <Text style={s.title}>
          {isCreate
            ? "Start a ride for your crew."
            : "Join a ride already underway."}
        </Text>
        <Text style={s.subtitle}>
          {isCreate
            ? "Pick an invite code and share it with your group."
            : "Ask your ride lead for the group's invite code."}
        </Text>
      </View>

      <View style={s.form}>
        <RideModeTabs mode={mode} onModeChange={setMode} />

        <Text style={s.fieldLabel}>
          {isCreate ? "Choose an invite code" : "Enter your invite code"}
        </Text>
        <View style={s.inputRow}>
          <Icon name="Key" size={19} color={colors.mutedForeground} />
          <TextInput
            accessibilityLabel={
              isCreate ? "Choose an invite code" : "Enter your invite code"
            }
            style={s.input}
            value={code}
            onChangeText={isCreate ? setCreateCode : setJoinCode}
            placeholder={isCreate ? "e.g. HIGHLAND-24" : "e.g. HIGHLAND-24"}
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={submit}
          />
        </View>
        <Text style={s.helper}>
          {isCreate
            ? "Share this code with everyone joining your ride."
            : "Ask your ride lead for the group's invite code."}
        </Text>

        {!!error && (
          <Text accessibilityLiveRegion="polite" style={s.error}>
            {error}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, busy }}
          disabled={disabled}
          onPress={submit}
          style={[s.submit, disabled && s.submitDisabled]}
        >
          <Text style={s.submitText}>
            {busy ? "One moment…" : isCreate ? "Create a ride" : "Join"}
          </Text>
          {!busy && (
            <Icon name="ChevronRight" size={18} color={colors.primaryForeground} />
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}
