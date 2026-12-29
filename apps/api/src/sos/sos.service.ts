import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { LiveTrackingGateway } from "../live-tracking/live-tracking.gateway";
import type { SosInput, SosEvent, SosOutput } from "../interfaces/sos-inputs";

/** Handles SOS events: persists a ride event and broadcasts urgently
 *  to all ride members via WebSocket. */
@Injectable()
export class SosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly liveTrackingGateway: LiveTrackingGateway,
  ) {}

  /** Trigger an SOS for the given rider in a ride. Persists a RideEvent
   *  of type "sos" and broadcasts to all ride members. */
  async triggerSos(
    rideId: string,
    userId: string,
    input: SosInput,
  ): Promise<SosOutput> {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { members: true },
    });
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    const member = ride.members.find((m) => m.userId === userId);
    if (!member) {
      throw new NotFoundException(`User ${userId} is not a member of ride ${rideId}`);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    const event = await this.prisma.rideEvent.create({
      data: {
        rideId,
        userId,
        type: "sos",
        payload: {
          lat: input.lat,
          lng: input.lng,
          speedMs: input.speedMs,
          headingDeg: input.headingDeg,
          accuracyM: input.accuracyM,
          message: input.message,
        },
      },
    });

    const eventPayload: SosEvent = {
      eventId: event.id,
      rideId,
      userId,
      userName: user.name,
      lat: input.lat,
      lng: input.lng,
      triggeredAt: event.createdAt.getTime(),
      speedMs: input.speedMs,
      headingDeg: input.headingDeg,
      accuracyM: input.accuracyM,
      message: input.message,
    };
    this.liveTrackingGateway.server?.to(rideId).emit("sos", eventPayload);

    return {
      eventId: event.id,
      triggeredAt: event.createdAt.getTime(),
    };
  }
}
