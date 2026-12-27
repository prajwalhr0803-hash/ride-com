import {
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";

import { AuthService } from "../auth/auth.service";

/** Socket augmented with the authenticated user after handshake auth. */
interface AuthedSocket extends Socket {
  user?: { id: string };
}

/** Live tracking WebSocket gateway.
 *
 * Clients authenticate with a session token (`auth: { token }` on connect),
 * join a ride room, and broadcast position updates to other ride members in
 * real time. HTTPS sync (POST /rides/{id}/sync) persists points for offline
 * replay; this gateway is the low-latency path while connected.
 */
@WebSocketGateway({ cors: true })
export class LiveTrackingGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly authService: AuthService) {}

  /** Authenticate the connection using the session token from handshake auth. */
  async handleConnection(socket: AuthedSocket): Promise<void> {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      socket.disconnect();
      return;
    }
    try {
      socket.user = await this.authService.validateSession(token);
    } catch {
      socket.disconnect();
    }
  }

  /** Join a ride room so the client receives live positions for that ride. */
  @SubscribeMessage("join-ride")
  handleJoinRide(socket: AuthedSocket, rideId: string): void {
    socket.join(rideId);
  }

  /** Broadcast a position update to all other members of the ride room. */
  @SubscribeMessage("position")
  handlePosition(
    socket: AuthedSocket,
    data: {
      rideId: string;
      lat: number;
      lng: number;
      speedMs?: number;
      headingDeg?: number;
      accuracyM?: number;
    },
  ): void {
    const user = socket.user;
    if (!user) {
      socket.disconnect();
      return;
    }
    this.server.to(data.rideId).emit("position", {
      userId: user.id,
      ...data,
      recordedAt: Date.now(),
    });
  }
}
