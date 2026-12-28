import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

import type { CreateRideInput, JoinRideInput } from "../interfaces/ride-inputs";
import { PrismaService } from "../prisma/prisma.service";

/** Ride creation, membership and lookup over Prisma. */
@Injectable()
export class RidesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Create a ride and enrol its creator as lead, in one transaction. */
  async createRide(input: CreateRideInput) {
    return this.prisma.$transaction(async (tx) => {
      try {
        const ride = await tx.ride.create({
          data: { creatorId: input.creatorId, joinCode: input.joinCode },
        });
        await tx.rideMember.create({
          data: { rideId: ride.id, userId: input.creatorId, role: "lead" },
        });
        return ride;
      } catch (error) {
        if (error instanceof PrismaClientKnownRequestError && error.code === "P2002") {
          const target = error.meta?.target;
          const fields = Array.isArray(target) ? target : [target];
          const isDuplicateJoinCode = fields.some((field) =>
            String(field).toLowerCase().replace(/[^a-z0-9]/g, "").includes("joincode"),
          );
          if (isDuplicateJoinCode) {
            throw new ConflictException(
              "Ride name already exists. Choose a different invite code.",
            );
          }
        }
        throw error;
      }
    });
  }

  /** Add a member to an existing ride. */
  async joinRide(rideId: string, input: JoinRideInput) {
    const ride = await this.prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new NotFoundException(`Ride ${rideId} not found`);
    return this.prisma.rideMember.create({
      data: { rideId, userId: input.userId, role: input.role ?? "member" },
    });
  }

  /** Join a ride by its invite code name instead of UUID. */
  async joinByCode(joinCode: string, userId: string) {
    const ride = await this.prisma.ride.findUnique({ where: { joinCode } });
    if (!ride) throw new NotFoundException(`Ride with code "${joinCode}" not found`);
    return this.joinRide(ride.id, { userId });
  }

  /** Fetch one ride with its members. */
  async getRide(rideId: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { members: true },
    });
    if (!ride) throw new NotFoundException(`Ride ${rideId} not found`);
    return ride;
  }
}
