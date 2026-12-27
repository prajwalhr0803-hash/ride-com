import {
  GoneException,
  NotFoundException,
} from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";
import { SharesService, hashToken } from "./shares.service";

function fakePrisma() {
  return {
    ride: { findUnique: jest.fn() },
    shareLink: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    rideEvent: { findFirst: jest.fn().mockResolvedValue(null) },
    $queryRaw: jest.fn().mockResolvedValue([]),
  };
}

const future = () => new Date(Date.now() + 60_000);

describe("hashToken", () => {
  it("is a sha256 hex digest, not the token itself", () => {
    const hash = hashToken("raw-token");
    expect(hash).toHaveLength(64);
    expect(hash).not.toContain("raw-token");
  });
});

describe("SharesService.createShare", () => {
  it("stores only the token hash and returns the raw token once", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue({ id: "ride-1" });
    prisma.shareLink.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: "link-1", ...data }),
    );
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );

    const result = await service.createShare("ride-1", { userId: "user-1" });

    expect(result.token).toBeTruthy();
    const stored = prisma.shareLink.create.mock.calls[0][0].data;
    expect(stored.tokenHash).toBe(hashToken(result.token));
    expect(stored.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects a missing ride", async () => {
    const prisma = fakePrisma();
    prisma.ride.findUnique.mockResolvedValue(null);
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );

    await expect(
      service.createShare("nope", { userId: "user-1" }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe("SharesService.getWatch", () => {
  it("returns member, latest position and sos state", async () => {
    const prisma = fakePrisma();
    const recordedAt = new Date();
    prisma.shareLink.findUnique.mockResolvedValue({
      rideId: "ride-1",
      userId: "user-1",
      revokedAt: null,
      expiresAt: future(),
      ride: { status: "active" },
      user: { id: "user-1", name: "Test Rider" },
    });
    prisma.$queryRaw.mockResolvedValue([
      { lat: 12.97, lng: 77.59, recordedAt },
    ]);
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );

    const view = await service.getWatch("raw-token");

    expect(view.member.name).toBe("Test Rider");
    expect(view.position).toEqual({ lat: 12.97, lng: 77.59, recordedAt });
    expect(view.sosActive).toBe(false);
  });

  it("rejects unknown and revoked tokens", async () => {
    const prisma = fakePrisma();
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );
    prisma.shareLink.findUnique.mockResolvedValue(null);
    await expect(service.getWatch("bad")).rejects.toBeInstanceOf(
      NotFoundException,
    );
    prisma.shareLink.findUnique.mockResolvedValue({
      revokedAt: new Date(),
      expiresAt: future(),
    });
    await expect(service.getWatch("revoked")).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it("rejects expired tokens with 410", async () => {
    const prisma = fakePrisma();
    prisma.shareLink.findUnique.mockResolvedValue({
      revokedAt: null,
      expiresAt: new Date(Date.now() - 1000),
    });
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );

    await expect(service.getWatch("old")).rejects.toBeInstanceOf(
      GoneException,
    );
  });
});

describe("SharesService.revokeShare", () => {
  it("stamps revokedAt", async () => {
    const prisma = fakePrisma();
    prisma.shareLink.findUnique.mockResolvedValue({ id: "link-1" });
    prisma.shareLink.update.mockResolvedValue({ id: "link-1" });
    const service = new SharesService(
      prisma as unknown as PrismaService,
    );

    await service.revokeShare("link-1");

    expect(prisma.shareLink.update).toHaveBeenCalledWith({
      where: { id: "link-1" },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
