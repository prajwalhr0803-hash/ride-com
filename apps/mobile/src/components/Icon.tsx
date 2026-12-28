import { MaterialIcons } from "@expo/vector-icons";
import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { colors } from "../design/styles";

type SymbolName = ComponentProps<typeof SymbolView>["name"];
type MaterialIconName = ComponentProps<typeof MaterialIcons>["name"];

export type IconName =
  | "User"
  | "Key"
  | "MapPin"
  | "Play"
  | "StopCircle"
  | "Download"
  | "LogOut"
  | "AlertCircle"
  | "ChevronRight"
  | "Fuel"
  | "Wine"
  | "Bed"
  | "Crosshair"
  | "Pause"
  | "ArrowUp"
  | "TurnLeft"
  | "TurnRight"
  | "UturnLeft"
  | "UturnRight"
  | "Flag"
  | "Close"
  | "Route"
  | "Group";

const ICONS: Record<IconName, { sf: SymbolName; material: MaterialIconName }> = {
  User: { sf: "person.crop.circle.fill", material: "person" },
  Key: { sf: "key.fill", material: "key" },
  MapPin: { sf: "mappin.and.ellipse", material: "location-on" },
  Play: { sf: "play.fill", material: "play-arrow" },
  StopCircle: { sf: "stop.circle.fill", material: "stop-circle" },
  Download: { sf: "arrow.down.to.line", material: "download" },
  LogOut: { sf: "rectangle.portrait.and.arrow.right", material: "logout" },
  AlertCircle: { sf: "sos.circle.fill", material: "sos" },
  ChevronRight: { sf: "chevron.right", material: "chevron-right" },
  Fuel: { sf: "fuelpump.fill", material: "local-gas-station" },
  Wine: { sf: "fork.knife", material: "restaurant" },
  Bed: { sf: "bed.double.fill", material: "hotel" },
  Crosshair: { sf: "location.circle.fill", material: "my-location" },
  Pause: { sf: "pause.fill", material: "pause" },
  ArrowUp: { sf: "arrow.up", material: "north" },
  TurnLeft: { sf: "arrow.turn.up.left", material: "turn-left" },
  TurnRight: { sf: "arrow.turn.up.right", material: "turn-right" },
  UturnLeft: { sf: "arrow.uturn.left", material: "undo" },
  UturnRight: { sf: "arrow.uturn.right", material: "redo" },
  Flag: { sf: "flag.checkered", material: "flag" },
  Close: { sf: "xmark", material: "close" },
  Route: { sf: "point.topleft.down.curvedto.point.bottomright.up", material: "alt-route" },
  Group: { sf: "person.2.fill", material: "groups" },
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

/** Render a matching native SF Symbol or Material icon without emoji glyphs. */
export function Icon({ name, size = 24, color = colors.foreground }: IconProps) {
  const icon = ICONS[name];
  if (process.env.EXPO_OS === "ios") {
    return (
      <SymbolView
        name={icon.sf}
        tintColor={color}
        weight="semibold"
        resizeMode="scaleAspectFit"
        style={{ width: size, height: size }}
        accessible={false}
      />
    );
  }
  return (
    <MaterialIcons
      name={icon.material}
      size={size}
      color={color}
      accessible={false}
    />
  );
}
