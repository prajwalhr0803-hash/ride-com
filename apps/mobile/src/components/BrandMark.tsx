import { StyleSheet, View } from "react-native";
import { colors } from "../design/styles";
import { Icon } from "./Icon";

interface BrandMarkProps {
  size?: number;
}

/** RideCom brand mark: GM3 primary-container tile with a white route pin.
 *  One mark everywhere — login, ride setup, profile. */
export function BrandMark({ size = 48 }: BrandMarkProps) {
  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.3),
        },
      ]}
    >
      <Icon name="MapPin" size={Math.round(size * 0.55)} color={colors.onPrimaryContainer} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    backgroundColor: colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15)",
  },
});
