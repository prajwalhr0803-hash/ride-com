import { ConflictException, NotFoundException } from "@nestjs/common";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";

import type { PrismaService } from "../prisma/prisma.service";
import { RidesService } from "./rides.service";

function fakePrisma() {
  const ride = {
    create: jest.fn().mockResolvedValue({ id: "ride-1" }),
    findUnique: jest.fn(),
  };
  const rideMember = { create: jest.fn().mockResolvedValue({}) };
  const tx = { ride, rideMember };
  return {
    ride,
    rideMember,
    $transaction: jest.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)),
  };
}

describe("RidesService", () => {
  it("createRide enrols the creator as lead in one transaction", async () => {
    const prisma = fakePrisma();
    const service = new RidesService(prisma as unknown as PrismaService);

    const ride = await service.createRide({
      creatorId: "user-1",
      joinCode: "ABC123",
    });

    expect(ride).toEqual({ id: "ride-1" });
    expect(prisma.rideMember.create).toHaveBeenCalledWith({
      data: { rideId: "ride-1", userId: "user-1", role: "lead" },
    });
  });

  it("createRide rejects a duplicate join code with ConflictException", async () => {
    const prisma = fakePrisma();
    const error = new PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "6.0.0",
      meta: { target: ["joinCode"] },
    });
    prisma.ride.create.mockRejectedValue(error);
    const service = new RidesService(prisma as unknown as PrismaService);

    await expect(
      service.createRide({ creatorId: "user-1", joinCode: "ABC123" }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("joinRide adds a member to an existing ride", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    const service = new RidesService(prisma as unknown as PrismaService);

    await service.joinRide("ride-1", { userId: "user-2" });

    expect(prisma.rideMember.create).toHaveBeenCalledWith({
      data: { rideId: "ride-1", userId: "user-2", role: "member" },
    });
  });

  it("joinRide rejects a missing ride", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue(null);
    const service = new RidesService(prisma as unknown as PrismaService);

    await expect(
      service.joinRide("nope", { userId: "user-2" }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("getRide rejects a missing ride", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue(null);
    const service = new RidesService(prisma as unknown as PrismaService);

    await expect(service.getRide("nope")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
