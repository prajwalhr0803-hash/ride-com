import {
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";
import { SyncService } from "./sync.service";
import type { SyncRideInput } from "../interfaces/sync-inputs";

function fakePrisma() {
  return {
    ride: { findUnique: jest.fn() },
    rideMember: { findUnique: jest.fn() },
    locationPoint: {
      findFirst: jest.fn(),
    },
    $queryRawUnsafe: jest.fn(),
  };
}

function makeService(prisma: ReturnType<typeof fakePrisma>) {
  return new SyncService(prisma as unknown as PrismaService);
}

const input: SyncRideInput = {
  points: [
    {
      recordedAt: 1000,
      seq: 1,
      lat: 12.9716,
      lng: 77.5946,
      speedMs: 10,
      headingDeg: 90,
      accuracyM: 5,
      batteryPct: 80,
    },
    {
      recordedAt: 2000,
      seq: 2,
      lat: 13.0,
      lng: 77.6,
      speedMs: 12,
      headingDeg: 100,
      accuracyM: 6,
      batteryPct: 75,
    },
  ],
};

describe("SyncService.syncRidePoints", () => {
  it("stores points and returns stored/skipped counts", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.rideMember.findUnique.mockResolvedValue({ rideId: "ride-1", userId: "user-1" });
    prisma.locationPoint.findFirst.mockResolvedValue(null);
    const service = makeService(prisma);

    const result = await service.syncRidePoints("ride-1", "user-1", input);

    expect(result).toEqual({ stored: 2, skipped: 0 });
    expect(prisma.$queryRawUnsafe).toHaveBeenCalledTimes(2);
  });

  it("skips duplicate points keyed by ride/user/seq", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.rideMember.findUnique.mockResolvedValue({ rideId: "ride-1", userId: "user-1" });
    prisma.locationPoint.findFirst
      .mockResolvedValueOnce({ id: "lp-1" }) // seq 1 exists
      .mockResolvedValueOnce(null); // seq 2 new
    const service = makeService(prisma);

    const result = await service.syncRidePoints("ride-1", "user-1", input);

    expect(result).toEqual({ stored: 1, skipped: 1 });
    expect(prisma.$queryRawUnsafe).toHaveBeenCalledTimes(1);
  });

  it("rejects a missing ride", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue(null);
    const service = makeService(prisma);

    await expect(
      service.syncRidePoints("nope", "user-1", input),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects a non-member user", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.rideMember.findUnique.mockResolvedValue(null);
    const service = makeService(prisma);

    await expect(
      service.syncRidePoints("ride-1", "user-9", input),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("stores zero points for an empty batch", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.rideMember.findUnique.mockResolvedValue({ rideId: "ride-1", userId: "user-1" });
    const service = makeService(prisma);

    const result = await service.syncRidePoints("ride-1", "user-1", {
      points: [],
    });

    expect(result).toEqual({ stored: 0, skipped: 0 });
    expect(prisma.$queryRawUnsafe).not.toHaveBeenCalled();
  });
});
