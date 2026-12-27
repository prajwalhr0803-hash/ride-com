import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SQLiteDatabase } from "expo-sqlite";

const { openDatabaseSyncMock } = vi.hoisted(() => ({
  openDatabaseSyncMock: vi.fn(),
}));

vi.mock("expo-sqlite", () => ({
  openDatabaseSync: openDatabaseSyncMock,
}));

import type { QueuedPoint } from "../interfaces/offline";
import { QueueStore } from "./offlineStore";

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

type ExecuteSyncReturn = {
  getAllSync?: () => QueuedPointRow[];
  getFirstSync?: () => { n: number } | null;
  changes: number;
};

type FakeDb = SQLiteDatabase & {
  setReturn(fragment: string, ret: ExecuteSyncReturn): void;
  statements(): Map<string, { executeSync: ReturnType<typeof vi.fn>; finalizeSync: ReturnType<typeof vi.fn> }>;
  execCalls(): string[];
};

function makeFakeDb(): FakeDb {
  const execCalls: string[] = [];
  const statements = new Map<string, { executeSync: ReturnType<typeof vi.fn>; finalizeSync: ReturnType<typeof vi.fn> }>();
  const returnsByFragment = new Map<string, ExecuteSyncReturn>();

  const db: FakeDb = {
    execSync: (sql: string) => {
      execCalls.push(sql);
    },
    prepareSync: (sql: string) => {
      if (!statements.has(sql)) {
        const stmt = { executeSync: vi.fn(), finalizeSync: vi.fn() };
        for (const [fragment, ret] of returnsByFragment) {
          if (sql.includes(fragment)) {
            stmt.executeSync.mockReturnValue(ret);
            break;
          }
        }
        statements.set(sql, stmt);
      }
      return statements.get(sql)!;
    },
    closeSync: vi.fn(),
    setReturn(fragment: string, ret: ExecuteSyncReturn) {
      returnsByFragment.set(fragment, ret);
    },
    statements() {
      return statements;
    },
    execCalls() {
      return execCalls;
    },
  } as unknown as FakeDb;
  return db;
}

function row(seq: number, recordedAt = seq * 1000): QueuedPointRow {
  return {
    ride_id: "ride-1",
    user_id: "user-1",
    recorded_at: recordedAt,
    seq,
    lat: 12.9716,
    lng: 77.5946,
    speed_ms: 10,
    heading_deg: 90,
    accuracy_m: 5,
    battery_pct: 80,
  };
}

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

function sqlContaining(db: FakeDb, fragment: string): string | undefined {
  return [...db.statements().keys()].find((sql) => sql.includes(fragment));
}

beforeEach(() => {
  vi.clearAllMocks();
  openDatabaseSyncMock.mockReset();
});

describe("QueueStore", () => {
  it("constructor opens ride-com.sqlite by default", () => {
    const db = makeFakeDb();
    openDatabaseSyncMock.mockReturnValue(db);
    new QueueStore();
    expect(openDatabaseSyncMock).toHaveBeenCalledWith("ride-com.sqlite");
  });

  it("init creates the queued_points table and index", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    store.init();
    expect(
      db.execCalls().some((sql) => sql.includes("CREATE TABLE IF NOT EXISTS queued_points"))
    ).toBe(true);
    expect(
      db.execCalls().some((sql) => sql.includes("CREATE INDEX IF NOT EXISTS idx_queued_points_ride"))
    ).toBe(true);
    expect(db.closeSync).not.toHaveBeenCalled();
  });

  it("enqueue inserts a point via INSERT OR IGNORE", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    store.enqueue(point(1));
    const insertSql = sqlContaining(db, "INSERT OR IGNORE");
    expect(insertSql).toBeDefined();
    const calls = db.statements().get(insertSql!)!.executeSync.mock.calls;
    expect(calls).toHaveLength(1);
    expect(calls[0][0]).toBe("ride-1");
    expect(calls[0][1]).toBe("user-1");
    expect(calls[0][2]).toBe(1000);
    expect(calls[0][3]).toBe(1);
  });

  it("enqueue issues a second insert for the same key (DB dedupes via PK)", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    store.enqueue(point(1));
    store.enqueue(point(1));
    const insertSql = sqlContaining(db, "INSERT OR IGNORE");
    expect(db.statements().get(insertSql!)!.executeSync.mock.calls).toHaveLength(2);
  });

  it("all returns points oldest first", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    db.setReturn("ORDER BY recorded_at, seq", {
      getAllSync: () => [row(1), row(2)],
      changes: 0,
    });
    const result = store.all();
    expect(result.map((p) => p.seq)).toEqual([1, 2]);
    expect(result[0].rideId).toBe("ride-1");
    expect(result[0].lat).toBe(12.9716);
  });

  it("takeBatch takes oldest limit, deletes them, returns remaining", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    db.setReturn("LIMIT ?", {
      getAllSync: () => [row(1), row(2)],
      changes: 0,
    });
    db.setReturn("COUNT(*)", { getFirstSync: () => ({ n: 1 }), changes: 0 });

    const { batch, remaining } = store.takeBatch(2);

    expect(batch.map((p) => p.seq)).toEqual([1, 2]);
    expect(remaining).toBe(1);
    const deleteStmt = db.statements().get(sqlContaining(db, "DELETE FROM queued_points")!)!;
    expect(deleteStmt.executeSync.mock.calls).toHaveLength(2);
    expect(deleteStmt.executeSync.mock.calls[0]).toEqual(["ride-1", "user-1", 1]);
    expect(deleteStmt.executeSync.mock.calls[1]).toEqual(["ride-1", "user-1", 2]);
    expect(db.execCalls().some((sql) => sql === "BEGIN")).toBe(true);
    expect(db.execCalls().some((sql) => sql === "COMMIT")).toBe(true);
  });

  it("takeBatch with empty queue returns empty batch and remaining count", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    db.setReturn("LIMIT ?", { getAllSync: () => [], changes: 0 });
    db.setReturn("COUNT(*)", { getFirstSync: () => ({ n: 0 }), changes: 0 });

    const { batch, remaining } = store.takeBatch(5);

    expect(batch).toEqual([]);
    expect(remaining).toBe(0);
    expect(db.execCalls().some((sql) => sql === "BEGIN")).toBe(false);
  });

  it("count returns the number of queued points", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    db.setReturn("COUNT(*)", { getFirstSync: () => ({ n: 7 }), changes: 0 });
    expect(store.count()).toBe(7);
  });

  it("count returns zero when there are no rows", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    db.setReturn("COUNT(*)", { getFirstSync: () => null, changes: 0 });
    expect(store.count()).toBe(0);
  });

  it("close closes the database", () => {
    const db = makeFakeDb();
    const store = new QueueStore(db);
    store.close();
    expect(db.closeSync).toHaveBeenCalledTimes(1);
  });
});
