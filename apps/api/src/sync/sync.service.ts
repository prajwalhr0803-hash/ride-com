import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import type { SyncRideInput, SyncRideOutput } from "../interfaces/sync-inputs";

/** Receives batched location points synced from a device's offline queue. */
@Injectable()
export class SyncService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Store a batch of location points for one ride.
   * Points are keyed by (ride, user, seq) so replays after network loss are
   * idempotent: duplicates keyed by the same user + seq are skipped.
   * Uses $queryRaw because Prisma does not generate create() for the
   * Unsupported geometry position field.
   */
  async syncRidePoints(
    rideId: string,
    userId: string,
    input: SyncRideInput,
  ): Promise<SyncRideOutput> {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    const member = await this.prisma.rideMember.findUnique({
      where: { rideId_userId: { rideId, userId } },
    });
    if (!member) {
      throw new ForbiddenException(`User ${userId} is not a member of ride ${rideId}`);
    }

    let stored = 0;
    let skipped = 0;
    for (const point of input.points) {
      const existing = await this.prisma.locationPoint.findFirst({
        where: { rideId, userId, seq: point.seq },
      });
      if (existing) {
        skipped++;
        continue;
      }
      await this.prisma.$queryRawUnsafe(
        `INSERT INTO location_points (ride_id, user_id, recorded_at, seq, position)
         VALUES ($1::uuid, $2::uuid, to_timestamp($3 / 1000.0), $4, ST_SetSRID(ST_MakePoint($5, $6), 4326))`,
        rideId,
        userId,
        point.recordedAt,
        point.seq,
        point.lng,
        point.lat,
      );
      stored++;
    }
    return { stored, skipped };
  }
}
