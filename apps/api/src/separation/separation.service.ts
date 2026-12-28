import { Injectable } from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";
import type {
  RiderPosition,
  SeparationAlert,
  SeparationGap,
  SeparationResult,
} from "../interfaces/separation-inputs";
import {
  SEPARATION_ALERT_DISTANCE_M,
  SEPARATION_CLEAR_DISTANCE_M,
  SEPARATION_ALERT_DURATION_MS,
  SEPARATION_STALE_THRESHOLD_MS,
} from "../interfaces/separation-inputs";

/** Haversine distance between two lat/lng points in metres. */
export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000; // Earth radius in metres
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Tracks hysteresis state per (ride, rider pair) gap. */
class GapState {
  lastExceededAt: number | null = null; // When gap first exceeded alert distance
  alerted = false; // Whether the alert is currently active
}

/** In-memory tracker for separation alert hysteresis. */
export class SeparationMonitor {
  private states = new Map<string, GapState>();

  private key(rideId: string, riderAId: string, riderBId: string): string {
    return `${rideId}:${riderAId}:${riderBId}`;
  }

  /** Evaluate a gap and return whether an alert should be raised or cleared. */
  checkGap(
    rideId: string,
    riderAId: string,
    riderBId: string,
    distanceMeters: number,
    now: number,
  ): { alert: boolean; clear: boolean } {
    const key = this.key(rideId, riderAId, riderBId);
    let state = this.states.get(key);
    if (!state) {
      state = new GapState();
      this.states.set(key, state);
    }

    if (distanceMeters > SEPARATION_ALERT_DISTANCE_M) {
      if (state.lastExceededAt === null) {
        state.lastExceededAt = now;
      }
      if (!state.alerted && now - state.lastExceededAt >= SEPARATION_ALERT_DURATION_MS) {
        state.alerted = true;
        return { alert: true, clear: false };
      }
      return { alert: false, clear: false };
    }

    if (distanceMeters < SEPARATION_CLEAR_DISTANCE_M) {
      state.lastExceededAt = null;
      if (state.alerted) {
        state.alerted = false;
        return { alert: false, clear: true };
      }
    }

    return { alert: false, clear: false };
  }

  /** Clear all state for a ride (e.g. when the ride ends). */
  clearRide(rideId: string): void {
    for (const key of this.states.keys()) {
      if (key.startsWith(`${rideId}:`)) {
        this.states.delete(key);
      }
    }
  }
}

/** Raw row from the latest_points query. */
interface LatestPositionRow {
  user_id: string;
  lat: number | string;
  lng: number | string;
  recorded_at: Date;
}

/** Separation alert service. Checks rider gaps against thresholds with hysteresis. */
@Injectable()
export class SeparationService {
  private readonly monitor = new SeparationMonitor();

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Check separation for all members of a ride.
   * Gets the latest position per rider, computes neighbour gaps, and applies
   * hysteresis + lost-contact logic.
   */
  async checkSeparation(rideId: string): Promise<SeparationResult> {
    const latestPoints = await this.prisma.$queryRawUnsafe<LatestPositionRow[]>(
      `SELECT DISTINCT ON (user_id)
         user_id,
         ST_Y(position) AS lat,
         ST_X(position) AS lng,
         recorded_at
       FROM location_points
       WHERE ride_id = $1
       ORDER BY user_id, recorded_at DESC`,
      rideId,
    );

    const positions: RiderPosition[] = latestPoints.map((row) => ({
      userId: row.user_id,
      lat: Number(row.lat),
      lng: Number(row.lng),
      recordedAt: new Date(row.recorded_at).getTime(),
      onStop: false, // TODO: check stop table when stop support is added
    }));

    // Sort riders by userId for deterministic neighbour ordering.
    // TODO: Project onto route geometry and sort by progress along route.
    positions.sort((a, b) => a.userId.localeCompare(b.userId));

    const gaps: SeparationGap[] = [];
    const alerts: SeparationAlert[] = [];
    const now = Date.now();

    for (let i = 0; i < positions.length - 1; i++) {
      const posA = positions[i]!;
      const posB = positions[i + 1]!;
      const distanceMeters = haversineMeters(
        posA.lat,
        posA.lng,
        posB.lat,
        posB.lng,
      );

      gaps.push({
        riderAId: posA.userId,
        riderBId: posB.userId,
        distanceMeters,
      });

      // Skip gap evaluation if either rider is on a stop.
      if (posA.onStop || posB.onStop) {
        continue;
      }

      // Lost contact if either position is stale.
      if (
        now - posA.recordedAt > SEPARATION_STALE_THRESHOLD_MS ||
        now - posB.recordedAt > SEPARATION_STALE_THRESHOLD_MS
      ) {
        const lastSeenAt =
          posA.recordedAt > posB.recordedAt ? posB.recordedAt : posA.recordedAt;
        alerts.push({
          rideId,
          riderAId: posA.userId,
          riderBId: posB.userId,
          type: "lost-contact",
          distanceMeters: null,
          lastSeenAt,
          alertedAt: now,
        });
        continue;
      }

      // Separation alert with hysteresis.
      const result = this.monitor.checkGap(
        rideId,
        posA.userId,
        posB.userId,
        distanceMeters,
        now,
      );
      if (result.alert) {
        alerts.push({
          rideId,
          riderAId: posA.userId,
          riderBId: posB.userId,
          type: "separation",
          distanceMeters,
          lastSeenAt: null,
          alertedAt: now,
        });
      }
    }

    return { rideId, gaps, alerts };
  }

  /** Clear all separation state for a ride (e.g. when the ride ends). */
  clearRide(rideId: string): void {
    this.monitor.clearRide(rideId);
  }
}
