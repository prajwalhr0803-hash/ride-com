import type { QueuedPoint } from "../interfaces/offline";

/** Stable identity of a queued point: per-rider sequence makes replays idempotent. */
function pointKey(point: QueuedPoint): string {
  return `${point.rideId}:${point.userId}:${point.seq}`;
}

/** Append a point unless its (ride, rider, seq) is already queued. Returns a new sorted queue. */
export function enqueuePoint(
  queue: readonly QueuedPoint[],
  point: QueuedPoint,
): QueuedPoint[] {
  if (queue.some((queued) => pointKey(queued) === pointKey(point))) {
    return [...queue];
  }
  return [...queue, point].sort(
    (a, b) => a.recordedAt - b.recordedAt || a.seq - b.seq,
  );
}

/** Take up to `limit` oldest queued points for one sync batch, plus the remaining queue. */
export function takeBatch(
  queue: readonly QueuedPoint[],
  limit = 100,
): { batch: QueuedPoint[]; rest: QueuedPoint[] } {
  return { batch: queue.slice(0, limit), rest: queue.slice(limit) };
}
