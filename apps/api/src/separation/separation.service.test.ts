import { describe, expect, it } from "@jest/globals";

import type { PrismaService } from "../prisma/prisma.service";
import { SeparationService } from "./separation.service";
import { haversineMeters } from "./separation.service";
import {
  SEPARATION_ALERT_DURATION_MS,
} from "../interfaces/separation-inputs";

type MockQueryRawUnsafe = {
  mockResolvedValue: (value: unknown) => void;
  mock: { calls: Array<unknown[]> };
};

function makePrisma() {
  return {
    $queryRawUnsafe: jest.fn(),
  } as unknown as PrismaService & {
    $queryRawUnsafe: MockQueryRawUnsafe;
  };
}

function makeService(prisma = makePrisma()) {
  return new SeparationService(prisma);
}

const now = 1_700_000_000_000; // Fixed timestamp for deterministic tests

function position(
  userId: string,
  lat: number,
  lng: number,
  recordedAt = now,
  onStop = false,
) {
  return {
    user_id: userId,
    lat: String(lat),
    lng: String(lng),
    recorded_at: new Date(recordedAt),
    on_stop: onStop,
  };
}

describe("haversineMeters", () => {
  it("returns 0 for the same point", () => {
    expect(haversineMeters(12.9716, 77.5946, 12.9716, 77.5946)).toBe(0);
  });

  it("returns approximately 100 km for 1 degree of latitude", () => {
    const d = haversineMeters(12.0, 77.0, 13.0, 77.0);
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_000);
  });

  it("is symmetric", () => {
    const a = haversineMeters(12.9716, 77.5946, 13.0, 78.0);
    const b = haversineMeters(13.0, 78.0, 12.9716, 77.5946);
    expect(a).toBeCloseTo(b, 0);
  });
});

describe("SeparationService.checkSeparation", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(now);
  });

  it("returns no gaps or alerts for a single rider", async () => {
    const prisma = makePrisma();
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
    ]);
    const service = makeService(prisma);

    const result = await service.checkSeparation("ride-1");

    expect(result.rideId).toBe("ride-1");
    expect(result.gaps).toEqual([]);
    expect(result.alerts).toEqual([]);
  });

  it("computes a gap between two riders", async () => {
    const prisma = makePrisma();
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
      position("rider-2", 12.9716, 77.6046), // ~1 km east
    ]);
    const service = makeService(prisma);

    const result = await service.checkSeparation("ride-1");

    expect(result.gaps).toHaveLength(1);
    expect(result.gaps[0]!.riderAId).toBe("rider-1");
    expect(result.gaps[0]!.riderBId).toBe("rider-2");
    expect(result.gaps[0]!.distanceMeters).toBeGreaterThan(900);
    expect(result.gaps[0]!.distanceMeters).toBeLessThan(1100);
    expect(result.alerts).toEqual([]);
  });

  it("triggers a separation alert when gap exceeds threshold for duration", async () => {
    const prisma = makePrisma();
    // Gap of 3 km, both riders fresh
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
      position("rider-2", 12.9716, 77.6246), // ~3 km east
    ]);
    const service = makeService(prisma);

    // First check: gap exceeded but not yet 20s
    const result1 = await service.checkSeparation("ride-1");
    expect(result1.alerts).toEqual([]);

    // Second check: advance time by 25s, gap still exceeded
    jest.setSystemTime(now + SEPARATION_ALERT_DURATION_MS + 5000);
    const result2 = await service.checkSeparation("ride-1");
    expect(result2.alerts).toHaveLength(1);
    expect(result2.alerts[0]!.type).toBe("separation");
    expect(result2.alerts[0]!.distanceMeters).toBeGreaterThan(2000);
  });

  it("clears a separation alert when gap drops below clear distance", async () => {
    const prisma = makePrisma();
    const service = makeService(prisma);

    // First: establish a separation alert
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
      position("rider-2", 12.9716, 77.6246), // ~3 km
    ]);
    jest.setSystemTime(now + SEPARATION_ALERT_DURATION_MS + 5000);
    await service.checkSeparation("ride-1"); // Alert raised

    // Then: gap drops below clear distance
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
      position("rider-2", 12.9716, 77.6016), // ~700 m
    ]);
    jest.setSystemTime(now + SEPARATION_ALERT_DURATION_MS + 10000);
    const result = await service.checkSeparation("ride-1");
    const clearAlerts = result.alerts.filter(
      (a) => a.type === "separation",
    );
    expect(clearAlerts).toEqual([]);
  });

  it("detects lost contact when a position is stale", async () => {
    const prisma = makePrisma();
    const service = makeService(prisma);

    // rider-2 position is 40s old (stale)
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946, now),
      position("rider-2", 12.9716, 77.5946, now - 40_000),
    ]);

    const result = await service.checkSeparation("ride-1");

    const lostContact = result.alerts.filter((a) => a.type === "lost-contact");
    expect(lostContact).toHaveLength(1);
    expect(lostContact[0]!.riderAId).toBe("rider-1");
    expect(lostContact[0]!.riderBId).toBe("rider-2");
    expect(lostContact[0]!.distanceMeters).toBeNull();
    expect(lostContact[0]!.lastSeenAt).toBe(now - 40_000);
  });

  it("skips gap evaluation when either rider is on a stop", async () => {
    const prisma = makePrisma();
    const service = makeService(prisma);

    // Gap of 3 km but rider-2 is on a stop (no time advancement needed)
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946, now),
      position("rider-2", 12.9716, 77.6246, now, true),
    ]);
    const result = await service.checkSeparation("ride-1");

    expect(result.alerts).toEqual([]);
  });

  it("sorts riders by userId for deterministic neighbour ordering", async () => {
    const prisma = makePrisma();
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-c", 12.9716, 77.5946),
      position("rider-a", 12.9716, 77.5956), // ~1 km from rider-c
      position("rider-b", 12.9716, 77.5976), // ~2 km from rider-a
    ]);
    const service = makeService(prisma);

    const result = await service.checkSeparation("ride-1");

    expect(result.gaps.map((g) => `${g.riderAId}-${g.riderBId}`)).toEqual([
      "rider-a-rider-b",
      "rider-b-rider-c",
    ]);
  });

  it("clears ride state on clearRide", async () => {
    const prisma = makePrisma();
    const service = makeService(prisma);

    // Establish a separation alert
    prisma.$queryRawUnsafe.mockResolvedValue([
      position("rider-1", 12.9716, 77.5946),
      position("rider-2", 12.9716, 77.6246),
    ]);
    jest.setSystemTime(now + SEPARATION_ALERT_DURATION_MS + 5000);
    await service.checkSeparation("ride-1");

    // Clear ride state
    service.clearRide("ride-1");

    // Gap still large but state reset - no alert until 20s passes again
    jest.setSystemTime(now + SEPARATION_ALERT_DURATION_MS + 10000);
    const result = await service.checkSeparation("ride-1");
    expect(result.alerts.filter((a) => a.type === "separation")).toEqual([]);
  });
});
