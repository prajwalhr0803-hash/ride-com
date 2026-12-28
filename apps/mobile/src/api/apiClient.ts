import type { QueuedPoint } from "../interfaces/offline";

/** Logged-in rider session returned by POST /auth/google. */
export interface Session {
  accessToken: string;
  user: { id: string; googleSub?: string; name: string };
}

/** Minimal ride shape returned by POST /rides. */
export interface CreatedRide {
  id: string;
  joinCode?: string;
}

/** Body for POST /rides/{id}/pullover. */
export interface PulloverRequest {
  lat: number;
  lng: number;
  speedMs?: number;
  headingDeg?: number;
  accuracyM?: number;
}

type FetchFn = typeof fetch;

/** HTTP client for the RideCom API (auth, rides, sync, pullover). */
export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly fetchFn: FetchFn = fetch,
  ) {}

  /** Exchange a Google ID token for a session. */
  async loginGoogle(idToken: string): Promise<Session> {
    return this.post<Session>("/auth/google", null, { idToken });
  }

  /** Create a ride with the given join code; caller becomes lead. */
  async createRide(token: string, joinCode: string): Promise<CreatedRide> {
    return this.post<CreatedRide>("/rides", token, { joinCode });
  }

  /** Join an existing ride by id. */
  async joinRide(token: string, rideId: string): Promise<unknown> {
    return this.post(`/rides/${rideId}/join`, token, {});
  }

  /** Send batched offline-queued points to POST /rides/{id}/sync. */
  async syncPoints(
    token: string,
    rideId: string,
    points: QueuedPoint[],
  ): Promise<{ stored: number; skipped: number }> {
    return this.post(`/rides/${rideId}/sync`, token, {
      points: points.map((p) => ({
        recordedAt: p.recordedAt,
        seq: p.seq,
        lat: p.lat,
        lng: p.lng,
        speedMs: p.speedMs,
        headingDeg: p.headingDeg,
        accuracyM: p.accuracyM,
        batteryPct: p.batteryPct,
      })),
    });
  }

  /** Trigger an SOS event for the ride. */
  async triggerSos(
    token: string,
    rideId: string,
    input: PulloverRequest & { message?: string },
  ): Promise<{ eventId: string }> {
    return this.post(`/rides/${rideId}/sos`, token, input);
  }

  /** Trigger a pullover event for the ride. */
  async triggerPullover(
    token: string,
    rideId: string,
    input: PulloverRequest,
  ): Promise<{ eventId: string }> {
    return this.post(`/rides/${rideId}/pullover`, token, input);
  }

  private async post<T>(
    path: string,
    token: string | null,
    body: unknown,
  ): Promise<T> {
    const response = await this.fetchFn(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    return (await response.json()) as T;
  }
}
