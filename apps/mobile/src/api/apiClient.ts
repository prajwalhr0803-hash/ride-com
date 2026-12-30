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

/** One stop on a ride (matches api StopOutput). */
export interface Stop {
  id: string;
  rideId: string;
  placeId: string | null;
  type: string;
  label?: string;
  lat: number;
  lng: number;
  addedBy: string;
  createdAt: number;
}

/** Spectator share link minted by POST /rides/{id}/shares. */
export interface ShareLink {
  id: string;
  token: string;
  expiresAt: string;
}

/** Body for POST /rides/{id}/stops. */
export interface CreateStopInput {
  lat: number;
  lng: number;
  type: string;
  placeId?: string;
  label?: string;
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

  /** Join an existing ride by invite code name instead of UUID.
   *  Server returns the membership row, which carries the ride UUID —
   *  every other ride endpoint (sos/pullover/stops/sync) keys off it. */
  async joinByCode(token: string, joinCode: string): Promise<{ rideId: string }> {
    return this.post<{ rideId: string }>("/rides/join-by-code", token, { joinCode });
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

  /** List all stops for a ride, oldest first. */
  async listStops(token: string, rideId: string): Promise<Stop[]> {
    return this.get<Stop[]>(`/rides/${rideId}/stops`, token);
  }

  /** Mint an expiring spectator share link for this rider (default 4h). */
  async createShare(token: string, rideId: string): Promise<ShareLink> {
    return this.post<ShareLink>(`/rides/${rideId}/shares`, token, {});
  }

  /** Add a stop suggested by the rider (uses the latest GPS fix for lat/lng). */
  async addStop(
    token: string,
    rideId: string,
    input: CreateStopInput,
  ): Promise<Stop> {
    return this.post<Stop>(`/rides/${rideId}/stops`, token, input);
  }

  private async get<T>(path: string, token: string | null): Promise<T> {
    return this.request<T>("GET", path, token, null);
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    token: string | null,
    body: unknown,
  ): Promise<T> {
    const response = await this.fetchFn(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      let message = `Request failed: ${response.status}`;
      try {
        const errorBody = await response.json();
        if (
          errorBody &&
          typeof errorBody === "object" &&
          "message" in errorBody
        ) {
          message = String((errorBody as { message: unknown }).message);
        }
      } catch {
        // ignore parse errors, use status message
      }
      throw new Error(message);
    }
    return (await response.json()) as T;
  }

  private async post<T>(
    path: string,
    token: string | null,
    body: unknown,
  ): Promise<T> {
    return this.request("POST", path, token, body);
  }
}
