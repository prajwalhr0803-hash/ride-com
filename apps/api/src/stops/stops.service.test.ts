import { NotFoundException } from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";
import { StopsService } from "./stops.service";
import { LiveTrackingGateway } from "../live-tracking/live-tracking.gateway";

function makePrisma() {
  return {
    ride: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    $queryRawUnsafe: jest.fn(),
  };
}

function makeGateway() {
  const emitMock = jest.fn();
  return {
    server: { to: jest.fn().mockReturnValue({ emit: emitMock }) },
    emitMock,
  };
}

function makeService(
  prisma: ReturnType<typeof makePrisma>,
  gateway = makeGateway(),
) {
  return new StopsService(
    prisma as unknown as PrismaService,
    gateway as unknown as LiveTrackingGateway,
  );
}

function memberRide() {
  return { id: "ride-1", members: [{ userId: "user-1" }] };
}

function stopRow(overrides: object = {}) {
  return {
    id: "stop-1",
    ride_id: "ride-1",
    place_id: "place-9",
    type: "fuel",
    label: "Tea break",
    lat: "12.97",
    lng: "77.59",
    added_by: "user-1",
    created_at: new Date("2026-12-28T10:00:00.000Z"),
    ...overrides,
  };
}

describe("StopsService.addStop", () => {
  it("persists a member-suggested stop and broadcasts stop_added", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue(memberRide());
    prisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Rider One",
    });
    prisma.$queryRawUnsafe.mockResolvedValue([stopRow()]);

    const result = await service.addStop("ride-1", "user-1", {
      lat: 12.97,
      lng: 77.59,
      type: "fuel",
      placeId: "place-9",
      label: "Tea break",
    });

    expect(result).toEqual({
      id: "stop-1",
      rideId: "ride-1",
      placeId: "place-9",
      type: "fuel",
      label: "Tea break",
      lat: 12.97,
      lng: 77.59,
      addedBy: "user-1",
      createdAt: new Date("2026-12-28T10:00:00.000Z").getTime(),
    });
    expect(gateway.server.to).toHaveBeenCalledWith("ride-1");
    expect(gateway.emitMock).toHaveBeenCalledWith("stop_added", {
      ...result,
      addedByName: "Rider One",
    });
  });

  it("defaults a missing placeId to null", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue(memberRide());
    prisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Rider One",
    });
    prisma.$queryRawUnsafe.mockResolvedValue([
      stopRow({ place_id: null }),
    ]);

    const result = await service.addStop("ride-1", "user-1", {
      lat: 12.97,
      lng: 77.59,
      type: "rest",
    });

    expect(prisma.$queryRawUnsafe.mock.calls[0][2]).toBeNull();
    expect(result.placeId).toBeNull();
  });

  it("rejects a missing ride", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue(null);

    await expect(
      service.addStop("nope", "user-1", { lat: 0, lng: 0, type: "fuel" }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.$queryRawUnsafe).not.toHaveBeenCalled();
  });

  it("rejects a non-member user", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue({
      id: "ride-1",
      members: [{ userId: "user-2" }],
    });

    await expect(
      service.addStop("ride-1", "user-1", { lat: 0, lng: 0, type: "fuel" }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.$queryRawUnsafe).not.toHaveBeenCalled();
  });
});

describe("StopsService.listStops", () => {
  it("returns ride stops oldest first", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.$queryRawUnsafe.mockResolvedValue([
      stopRow(),
      stopRow({ id: "stop-2", type: "food", place_id: null }),
    ]);

    const result = await service.listStops("ride-1");

    expect(result).toHaveLength(2);
    expect(result[0]!.id).toBe("stop-1");
    expect(result[1]!.type).toBe("food");
  });

  it("rejects a missing ride", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue(null);

    await expect(service.listStops("nope")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
