import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service";
import { LiveTrackingGateway } from "../live-tracking/live-tracking.gateway";
import type {
  CreateStopInput,
  StopOutput,
} from "../interfaces/stop-inputs";

/** Row returned by the stops queries below. */
interface StopRow {
  id: string;
  ride_id: string;
  place_id: string | null;
  type: string;
  label: string;
  lat: number;
  lng: number;
  added_by: string;
  created_at: Date;
}

/** Ride stops: members suggest stops, which are persisted and broadcast
 *  to the ride over WebSocket. Uses $queryRawUnsafe for inserts/selects
 *  because Prisma does not model the PostGIS position column. */
@Injectable()
export class StopsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly liveTrackingGateway: LiveTrackingGateway,
  ) {}

  /** Verify the ride exists and the user is a member. Returns rider name. */
  private async assertMember(
    rideId: string,
    userId: string,
  ): Promise<string> {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { members: true },
    });
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    const member = ride.members.find((m) => m.userId === userId);
    if (!member) {
      throw new NotFoundException(
        `User ${userId} is not a member of ride ${rideId}`,
      );
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`);
    }
    return user.name;
  }

  /** Add a stop suggested by a ride member and broadcast it to the ride. */
  async addStop(
    rideId: string,
    userId: string,
    input: CreateStopInput,
  ): Promise<StopOutput> {
    const userName = await this.assertMember(rideId, userId);

    const label = input.label?.trim() || input.type;
    const rows = await this.prisma.$queryRawUnsafe<StopRow[]>(
      `INSERT INTO stops (id, ride_id, place_id, type, label, position, added_by)
       VALUES (gen_random_uuid(), $1::uuid, $2, $3, $4, ST_SetSRID(ST_MakePoint($5, $6), 4326), $7::uuid)
       RETURNING id, ride_id, place_id, type, label,
                 ST_Y(position) AS lat, ST_X(position) AS lng,
                 added_by, created_at`,
      rideId,
      input.placeId ?? null,
      input.type,
      label,
      input.lng,
      input.lat,
      userId,
    );
    const row = rows[0];
    if (!row) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }

    const stop: StopOutput = {
      id: row.id,
      rideId: row.ride_id,
      placeId: row.place_id,
      type: row.type,
      label: row.label ?? label,
      lat: Number(row.lat),
      lng: Number(row.lng),
      addedBy: row.added_by,
      createdAt: new Date(row.created_at).getTime(),
    };
    this.liveTrackingGateway.server?.to(rideId)
      .emit("stop_added", { ...stop, addedByName: userName });
    return stop;
  }

  /** List all stops for one ride, oldest first. */
  async listStops(rideId: string): Promise<StopOutput[]> {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });
    if (!ride) {
      throw new NotFoundException(`Ride ${rideId} not found`);
    }
    const rows = await this.prisma.$queryRawUnsafe<StopRow[]>(
      `SELECT id, ride_id, place_id, type, label,
              ST_Y(position) AS lat, ST_X(position) AS lng,
              added_by, created_at
       FROM stops
       WHERE ride_id = $1
       ORDER BY created_at ASC`,
      rideId,
    );
    return rows.map((row) => ({
      id: row.id,
      rideId: row.ride_id,
      placeId: row.place_id,
      type: row.type,
      label: row.label ?? row.type,
      lat: Number(row.lat),
      lng: Number(row.lng),
      addedBy: row.added_by,
      createdAt: new Date(row.created_at).getTime(),
    }));
  }
}
