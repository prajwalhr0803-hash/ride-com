import type { QueuedPoint } from "../interfaces/offline";
import { QueueStore } from "../utils/offlineStore";

/** A single location fix delivered by the location provider. */
export interface LocationFix {
  coords: {
    latitude: number;
    longitude: number;
    speed?: number | null;
    heading?: number | null;
    accuracy: number;
  };
  /** Device time, ms since epoch. */
  timestamp: number;
}

/** Minimal expo-location surface the tracker needs. Easy to mock in tests. */
export interface LocationProvider {
  requestForegroundPermissionsAsync(): Promise<{ status: string }>;
  watchPositionAsync(
    options: unknown,
    callback: (fix: LocationFix) => void,
  ): Promise<{ subscription: { remove(): void } }>;
}

/** Options for starting location tracking. */
export interface TrackingOptions {
  /** Minimum ms between recorded fixes. Defaults to 5000 (5 s, offline cadence). */
  intervalMs?: number;
  /** Optional battery level provider (0-100). Defaults to -1 (unknown). */
  getBatteryPct?: () => number;
  /** Called with each queued point as fixes arrive (e.g. to update UI). */
  onFix?: (point: QueuedPoint) => void;
}

/** Records GPS fixes and queues them for offline sync via QueueStore. */
export class LocationTracker {
  private subscription: { remove(): void } | null = null;
  private seq = 0;
  private running = false;

  constructor(
    private readonly store: QueueStore,
    private readonly provider: LocationProvider,
    private readonly rideId: string,
    private readonly userId: string,
    private readonly options: TrackingOptions = {},
  ) {}

  /** Start watching location and enqueue each fix. Returns the permission status. */
  async start(): Promise<{ status: string }> {
    if (this.running) return { status: "already-running" };
    const permission = await this.provider.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") {
      return permission;
    }
    this.running = true;
    const result = await this.provider.watchPositionAsync(
      { timeInterval: this.options.intervalMs ?? 5000 },
      (fix) => this.handleFix(fix),
    );
    this.subscription = result.subscription;
    return { status: "granted" };
  }

  /** Stop watching location. Safe to call when not running. */
  stop(): void {
    this.subscription?.remove();
    this.subscription = null;
    this.running = false;
  }

  /** Whether tracking is currently active. */
  isRunning(): boolean {
    return this.running;
  }

  /** Number of points queued so far (delegates to the store). */
  queuedCount(): number {
    return this.store.count();
  }

  private handleFix(fix: LocationFix): void {
    const point: QueuedPoint = {
      rideId: this.rideId,
      userId: this.userId,
      recordedAt: fix.timestamp,
      seq: this.seq++,
      lat: fix.coords.latitude,
      lng: fix.coords.longitude,
      speedMs: fix.coords.speed ?? 0,
      headingDeg: fix.coords.heading ?? 0,
      accuracyM: fix.coords.accuracy,
      batteryPct: this.options.getBatteryPct?.() ?? -1,
    };
    this.store.enqueue(point);
    this.options.onFix?.(point);
  }
}
