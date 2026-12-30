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
  | "Gps"
  | "Play"
  | "Refresh"
  | "StopCircle"
  | "Straight"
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
  | "ArrowDown"
  | "TurnLeft"
  | "TurnRight"
  | "SlightLeft"
  | "SlightRight"
  | "SharpLeft"
  | "SharpRight"
  | "UturnLeft"
  | "UturnRight"
  | "Merge"
  | "ForkLeft"
  | "ForkRight"
  | "ExitRamp"
  | "Roundabout"
  | "Flag"
  | "Close"
  | "Route"
  | "Group"
  | "Search"
  | "Tag"
  | "Spotify"
  | "Shuffle"
  | "Repeat"
  | "MusicNote"
  | "SkipPrevious"
  | "SkipNext"
  | "Share"
  | "Plus"
  | "Pencil"
  | "Trash"
  | "Check"
  | "Bike";

const ICONS: Record<IconName, { sf: SymbolName; material: MaterialIconName }> = {
  User: { sf: "person.crop.circle.fill", material: "person" },
  Key: { sf: "key.fill", material: "key" },
  MapPin: { sf: "mappin.and.ellipse", material: "location-on" },
  Gps: { sf: "location.fill", material: "gps-fixed" },
  Play: { sf: "play.fill", material: "play-arrow" },
  Refresh: { sf: "arrow.counterclockwise", material: "refresh" },
  StopCircle: { sf: "stop.circle.fill", material: "stop-circle" },
  Straight: { sf: "arrow.up", material: "arrow-forward" },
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
  ArrowDown: { sf: "arrow.down", material: "south" },
  TurnLeft: { sf: "arrow.turn.up.left", material: "turn-left" },
  TurnRight: { sf: "arrow.turn.up.right", material: "turn-right" },
  SlightLeft: { sf: "arrow.turn.up.left", material: "turn-slight-left" },
  SlightRight: { sf: "arrow.turn.up.right", material: "turn-slight-right" },
  SharpLeft: { sf: "arrow.turn.up.left", material: "turn-sharp-left" },
  SharpRight: { sf: "arrow.turn.up.right", material: "turn-sharp-right" },
  UturnLeft: { sf: "arrow.uturn.left", material: "undo" },
  UturnRight: { sf: "arrow.uturn.right", material: "redo" },
  Merge: { sf: "arrow.merge", material: "merge" },
  ForkLeft: { sf: "arrow.branch", material: "directions" },
  ForkRight: { sf: "arrow.branch", material: "directions" },
  ExitRamp: { sf: "arrow.turn.up.right", material: "exit-to-app" },
  Roundabout: { sf: "arrow.circlepath", material: "navigation" },
  Flag: { sf: "flag.checkered", material: "flag" },
  Close: { sf: "xmark", material: "close" },
  Route: { sf: "point.topleft.down.curvedto.point.bottomright.up", material: "alt-route" },
  Group: { sf: "person.2.fill", material: "groups" },
  Search: { sf: "magnifyingglass", material: "search" },
  Tag: { sf: "tag.fill", material: "local-offer" },
  Spotify: { sf: "circle.fill", material: "music-note" },
  Shuffle: { sf: "shuffle", material: "shuffle" },
  Repeat: { sf: "repeat", material: "repeat" },
  MusicNote: { sf: "music.note", material: "music-note" },
  SkipPrevious: { sf: "backward.fill", material: "skip-previous" },
  SkipNext: { sf: "forward.fill", material: "skip-next" },
  Share: { sf: "square.and.arrow.up", material: "share" },
  Plus: { sf: "plus", material: "add" },
  Pencil: { sf: "pencil", material: "edit" },
  Trash: { sf: "trash", material: "delete" },
  Check: { sf: "checkmark", material: "check" },
  Bike: { sf: "bicycle", material: "two-wheeler" },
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
