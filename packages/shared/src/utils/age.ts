import { STALE_POSITION_S } from "../constants/ride";

/** Whole seconds since a position was recorded; never negative. */
export function ageSeconds(recordedAtMs: number, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - recordedAtMs) / 1000));
}

/** True when a recorded position is too old to render as live. */
export function isStale(recordedAtMs: number, nowMs: number): boolean {
  return nowMs - recordedAtMs > STALE_POSITION_S * 1000;
}
