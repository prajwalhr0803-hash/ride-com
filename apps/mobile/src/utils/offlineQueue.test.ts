import { describe, expect, it } from "vitest";

import type { QueuedPoint } from "../interfaces/offline";
import { enqueuePoint, takeBatch } from "./offlineQueue";

function point(seq: number, recordedAt = seq * 1000): QueuedPoint {
  return {
    rideId: "ride-1",
    userId: "user-1",
    recordedAt,
    seq,
    lat: 12.9716,
    lng: 77.5946,
    speedMs: 10,
    headingDeg: 90,
    accuracyM: 5,
    batteryPct: 80,
  };
}

describe("enqueuePoint", () => {
  it("appends and sorts by recordedAt then seq", () => {
    const queue = enqueuePoint(enqueuePoint([], point(2)), point(1));
    expect(queue.map((p) => p.seq)).toEqual([1, 2]);
  });

  it("drops replays with the same ride/rider/seq", () => {
    const once = enqueuePoint([], point(1));
    const twice = enqueuePoint(once, point(1));
    expect(twice).toHaveLength(1);
  });

  it("keeps same seq from different riders", () => {
    const queue = enqueuePoint(
      enqueuePoint([], point(1)),
      { ...point(1), userId: "user-2" },
    );
    expect(queue).toHaveLength(2);
  });
});

describe("takeBatch", () => {
  it("splits oldest batch from the rest", () => {
    const queue = [point(1), point(2), point(3)];
    const { batch, rest } = takeBatch(queue, 2);
    expect(batch.map((p) => p.seq)).toEqual([1, 2]);
    expect(rest.map((p) => p.seq)).toEqual([3]);
  });
});
