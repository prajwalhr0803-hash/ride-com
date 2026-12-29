/** Navigation display helpers: formatting and lane-arrow computation. */

import type { NavigationState, TurnDirection } from "./types";

export type LaneArrow = "straight" | "left" | "right" | "slight_left" | "slight_right" | "merge";

export function laneArrowsForTurn(type: TurnDirection): LaneArrow[] {
  switch (type) {
    case "straight":
      return ["straight", "straight"];
    case "left":
      return ["left", "straight"];
    case "right":
      return ["straight", "right"];
    case "slight_left":
      return ["slight_left", "straight"];
    case "slight_right":
      return ["straight", "slight_right"];
    case "sharp_left":
      return ["left"];
    case "sharp_right":
      return ["right"];
    case "merge":
      return ["merge"];
    case "fork_left":
      return ["straight", "left"];
    case "fork_right":
      return ["right", "straight"];
    case "exit_ramp":
      return ["straight", "right"];
    case "roundabout":
      return ["straight"];
    case "depart":
    case "uturn_left":
    case "uturn_right":
    case "arrive":
    default:
      return ["straight"];
  }
}

export function formatDistance(meters: number): string {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(1)} km`
    : `${Math.round(meters)} m`;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min`;
}

export function formatArrivalTime(seconds: number): string {
  return new Date(Date.now() + seconds * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTimeDifference(seconds: number): string {
  const minutes = Math.round(Math.abs(seconds) / 60);
  return seconds > 0 ? `Saves ${minutes} min` : `${minutes} min slower`;
}

export function displayInstruction(turn: NonNullable<NavigationState["nextTurn"]>): string {
  if (turn.maneuverType === "depart" || turn.type === "depart") {
    return "Continue straight";
  }
  if (turn.instruction?.includes("stop") || turn.instruction?.includes("Stop")) {
    return turn.instruction;
  }
  return turn.instruction;
}
