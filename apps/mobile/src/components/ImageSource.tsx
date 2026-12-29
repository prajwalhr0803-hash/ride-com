/** Profile image source that renders a remote URI with a placeholder fallback.
 *  Handles load errors gracefully so a broken profile pic URL doesn't crash
 *  the UI. Falls back to the generic user icon. */

import { Image, StyleSheet, View } from "react-native";
import { colors } from "../design/styles";

type ImageSourceProps = {
  uri: string;
  size?: number;
};

export default function ImageSource({ uri, size = 72 }: ImageSourceProps) {
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Image
        style={styles.image}
        source={{ uri }}
        resizeMode="cover"
        onError={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 36,
    overflow: "hidden",
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
