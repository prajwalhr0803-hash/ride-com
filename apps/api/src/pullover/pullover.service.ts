import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { LiveTrackingGateway } from "../live-tracking/live-tracking.gateway";
import type { PulloverInput, PulloverEvent, PulloverOutput } from "../interfaces/pullover-inputs";

/** Handles pullover button events: persists a ride event and broadcasts
 *  to all ride members via WebSocket. */
@Injectable()
export class PulloverService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly liveTrackingGateway: LiveTrackingGateway,
  ) {}

  /** Trigger a pullover for the given rider in a ride.
   *  Persists a RideEvent and broadcasts to all ride members. */
  async triggerPullover(
    rideId: string,
    userId: string,
    input: PulloverInput,
  ): Promise<PulloverOutput> {
    // Verify the ride exists and the user is a member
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

    // Get user name for the broadcast
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }

    // Persist the pullover event
    const event = await this.prisma.rideEvent.create({
      data: {
        rideId,
        userId,
        type: "pullover",
        payload: {
          lat: input.lat,
          lng: input.lng,
          speedMs: input.speedMs,
          headingDeg: input.headingDeg,
          accuracyM: input.accuracyM,
        },
      },
    });

    // Broadcast to all ride members via WebSocket
    const eventPayload: PulloverEvent = {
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
    };
    this.liveTrackingGateway.server?.to(rideId).emit("pullover", eventPayload);

    return {
      eventId: event.id,
      triggeredAt: event.createdAt.getTime(),
    };
  }
}
