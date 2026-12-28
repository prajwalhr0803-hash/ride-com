import {
  NotFoundException,
} from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";
import { SosService } from "./sos.service";
import { LiveTrackingGateway } from "../live-tracking/live-tracking.gateway";

function makePrisma() {
  return {
    ride: {
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
    rideEvent: {
      create: jest.fn(),
    },
  };
}

function makeGateway() {
  const emitMock = jest.fn();
  return {
    server: {
      to: jest.fn().mockReturnValue({ emit: emitMock }),
    },
    emitMock,
  };
}

function makeService(
  prisma: ReturnType<typeof makePrisma>,
  gateway = makeGateway(),
) {
  return new SosService(
    prisma as unknown as PrismaService,
    gateway as unknown as LiveTrackingGateway,
  );
}

describe("SosService.triggerSos", () => {
  it("persists a sos event and broadcasts to ride members", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue({
      id: "ride-1",
      members: [{ userId: "user-1" }],
    });
    prisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Rider One",
    });
    prisma.rideEvent.create.mockResolvedValue({
      id: "event-1",
      createdAt: new Date("2026-12-27T20:00:00.000Z"),
    });

    const result = await service.triggerSos("ride-1", "user-1", {
      lat: 12.9716,
      lng: 77.5946,
      speedMs: 10,
      headingDeg: 90,
      accuracyM: 5,
    });

    expect(result).toEqual({
      eventId: "event-1",
      triggeredAt: new Date("2026-12-27T20:00:00.000Z").getTime(),
    });

    expect(prisma.rideEvent.create).toHaveBeenCalledWith({
      data: {
        rideId: "ride-1",
        userId: "user-1",
        type: "sos",
        payload: {
          lat: 12.9716,
          lng: 77.5946,
          speedMs: 10,
          headingDeg: 90,
          accuracyM: 5,
        },
      },
    });

    expect(gateway.server.to).toHaveBeenCalledWith("ride-1");
    expect(gateway.emitMock).toHaveBeenCalledWith("sos", {
      eventId: "event-1",
      rideId: "ride-1",
      userId: "user-1",
      userName: "Rider One",
      lat: 12.9716,
      lng: 77.5946,
      triggeredAt: new Date("2026-12-27T20:00:00.000Z").getTime(),
      speedMs: 10,
      headingDeg: 90,
      accuracyM: 5,
    });
  });

  it("rejects a missing ride", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue(null);

    await expect(
      service.triggerSos("nope", "user-1", { lat: 0, lng: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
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
      service.triggerSos("ride-1", "user-1", { lat: 0, lng: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects a missing user", async () => {
    const prisma = makePrisma();
    const gateway = makeGateway();
    const service = makeService(prisma, gateway);

    prisma.ride.findUnique.mockResolvedValue({
      id: "ride-1",
      members: [{ userId: "user-1" }],
    });
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.triggerSos("ride-1", "user-1", { lat: 0, lng: 0 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
