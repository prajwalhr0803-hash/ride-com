import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

import { type Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";

interface RideMember {
  userId: string;
  name: string;
  lat: number;
  lng: number;
}

interface UseLiveTrackingProps {
  session: Session | null;
  rideId: string | null;
  latestPoint: QueuedPoint | null;
}

export interface UseLiveTrackingReturn {
  members: RideMember[];
  sosEvent: {
    userId: string;
    userName: string;
    lat: number;
    lng: number;
    triggeredAt: number;
  } | null;
}

/** WebSocket live tracking: joins the ride room and broadcasts/receives
 *  member positions in real time. Returns the current member list. */
export function useLiveTracking({
  session,
  rideId,
  latestPoint,
}: UseLiveTrackingProps): UseLiveTrackingReturn {
  const [members, setMembers] = useState<RideMember[]>([]);
  const [sosEvent, setSosEvent] = useState<{
    userId: string;
    userName: string;
    lat: number;
    lng: number;
    triggeredAt: number;
  } | null>(null);
  const socketRef = useRef<Socket | null>(null);

  // Connect to the ride room and receive member positions.
  useEffect(() => {
    if (!session || !rideId) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setMembers([]);
      return;
    }
    const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
    const WS_BASE_URL = API_BASE_URL.replace(/^http/, "ws");
    const socket = io(WS_BASE_URL, {
      auth: { token: session.accessToken },
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      void socket.emit("join-ride", rideId);
    });

    socket.on("position", (data: { userId: string; lat: number; lng: number; name?: string }) => {
      if (data.userId === session.user.id) return;
      setMembers((prev) => {
        const existing = prev.find((m) => m.userId === data.userId);
        const member = {
          userId: data.userId,
          name: data.name ?? `Rider ${data.userId.slice(-4)}`,
          lat: data.lat,
          lng: data.lng,
        };
        if (existing) return prev.map((m) => (m.userId === data.userId ? member : m));
        return [...prev, member];
      });
    });

    // Listen for SOS events from any ride member.
    socket.on("sos", (data: { userId: string; userName: string; lat: number; lng: number; triggeredAt: number }) => {
      setSosEvent(data);
      // Auto-dismiss the SOS alert after 30 seconds.
      const timer = setTimeout(() => setSosEvent(null), 30_000);
      return () => clearTimeout(timer);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setMembers([]);
    };
  }, [session, rideId]);

  // Broadcast own position to the ride room whenever a fix arrives.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !latestPoint || !rideId) return;
    void socket.emit("position", {
      rideId,
      lat: latestPoint.lat,
      lng: latestPoint.lng,
      speedMs: latestPoint.speedMs,
      headingDeg: latestPoint.headingDeg,
      accuracyM: latestPoint.accuracyM,
    });
  }, [latestPoint, rideId, socketRef.current]);

  return { members, sosEvent };
}
