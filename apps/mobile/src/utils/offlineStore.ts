import { openDatabaseSync, type SQLiteDatabase } from "expo-sqlite";

import type { QueuedPoint } from "../interfaces/offline";

/** One row of the queued_points table (snake_case column names). */
interface QueuedPointRow {
  ride_id: string;
  user_id: string;
  recorded_at: number;
  seq: number;
  lat: number;
  lng: number;
  speed_ms: number;
  heading_deg: number;
  accuracy_m: number;
  battery_pct: number;
}

const DB_NAME = "ride-com.sqlite";

/** SQLite-backed persistent store for the offline location-queue. */
export class QueueStore {
  private readonly db: SQLiteDatabase;

  constructor(db?: SQLiteDatabase) {
    this.db = db ?? openDatabaseSync(DB_NAME);
  }

  /** Create the queued_points table if it does not yet exist. */
  init(): void {
    this.db.execSync(`
      CREATE TABLE IF NOT EXISTS queued_points (
        ride_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        recorded_at INTEGER NOT NULL,
        seq INTEGER NOT NULL,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        speed_ms REAL NOT NULL,
        heading_deg REAL NOT NULL,
        accuracy_m REAL NOT NULL,
        battery_pct INTEGER NOT NULL,
        PRIMARY KEY (ride_id, user_id, seq)
      );
      CREATE INDEX IF NOT EXISTS idx_queued_points_ride
        ON queued_points(ride_id, recorded_at, seq);
    `);
  }

  /** Persist one point; duplicates keyed by ride/rider/seq are ignored. */
  enqueue(point: QueuedPoint): void {
    const row = toRow(point);
    const stmt = this.db.prepareSync(
      `INSERT OR IGNORE INTO queued_points
        (ride_id, user_id, recorded_at, seq, lat, lng, speed_ms, heading_deg, accuracy_m, battery_pct)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    try {
      stmt.executeSync(
        row.ride_id,
        row.user_id,
        row.recorded_at,
        row.seq,
        row.lat,
        row.lng,
        row.speed_ms,
        row.heading_deg,
        row.accuracy_m,
        row.battery_pct,
      );
    } finally {
      stmt.finalizeSync();
    }
  }

  /** Return every queued point, oldest first. */
  all(): QueuedPoint[] {
    const stmt = this.db.prepareSync(
      `SELECT ride_id, user_id, recorded_at, seq, lat, lng, speed_ms, heading_deg, accuracy_m, battery_pct
        FROM queued_points
        ORDER BY recorded_at, seq`
    );
    try {
      return stmt.executeSync<QueuedPointRow>().getAllSync().map(toPoint);
    } finally {
      stmt.finalizeSync();
    }
  }

  /** Take the oldest `limit` points, delete them, return them plus the remaining count. */
  takeBatch(limit = 100): { batch: QueuedPoint[]; remaining: number } {
    const batch = this.oldestRows(limit).map(toPoint);
    if (batch.length === 0) {
      return { batch, remaining: this.count() };
    }
    this.db.execSync("BEGIN");
    try {
      const del = this.db.prepareSync(
        `DELETE FROM queued_points WHERE ride_id = ? AND user_id = ? AND seq = ?`
      );
      try {
        for (const point of batch) {
          del.executeSync(point.rideId, point.userId, point.seq);
        }
      } finally {
        del.finalizeSync();
      }
      this.db.execSync("COMMIT");
    } catch (error) {
      this.db.execSync("ROLLBACK");
      throw error;
    }
    return { batch, remaining: this.count() };
  }

  /** Return the oldest `limit` queued rows. */
  private oldestRows(limit: number): QueuedPointRow[] {
    const stmt = this.db.prepareSync(
      `SELECT ride_id, user_id, recorded_at, seq, lat, lng, speed_ms, heading_deg, accuracy_m, battery_pct
        FROM queued_points
        ORDER BY recorded_at, seq
        LIMIT ?`
    );
    try {
      return stmt.executeSync<QueuedPointRow>(limit).getAllSync();
    } finally {
      stmt.finalizeSync();
    }
  }

  /** Number of points still queued. */
  count(): number {
    const stmt = this.db.prepareSync(`SELECT COUNT(*) AS n FROM queued_points`);
    try {
      return stmt.executeSync<{ n: number }>().getFirstSync()?.n ?? 0;
    } finally {
      stmt.finalizeSync();
    }
  }

  close(): void {
    this.db.closeSync();
  }
}

function toRow(point: QueuedPoint): QueuedPointRow {
  return {
    ride_id: point.rideId,
    user_id: point.userId,
    recorded_at: point.recordedAt,
    seq: point.seq,
    lat: point.lat,
    lng: point.lng,
    speed_ms: point.speedMs,
    heading_deg: point.headingDeg,
    accuracy_m: point.accuracyM,
    battery_pct: point.batteryPct,
  };
}

function toPoint(row: QueuedPointRow): QueuedPoint {
  return {
    rideId: row.ride_id,
    userId: row.user_id,
    recordedAt: row.recorded_at,
    seq: row.seq,
    lat: row.lat,
    lng: row.lng,
    speedMs: row.speed_ms,
    headingDeg: row.heading_deg,
    accuracyM: row.accuracy_m,
    batteryPct: row.battery_pct,
  };
}
