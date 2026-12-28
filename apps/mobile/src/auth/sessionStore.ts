/** Persisted session store using SQLite (expo-sqlite).
 *  Survives app restarts so the user stays signed in across launches.
 */

import { openDatabaseSync } from "expo-sqlite";

const DB_NAME = "ridecom_session.db";

export interface StoredSession {
  accessToken: string;
  userId: string;
  userName: string;
  email: string | null;
  pictureUrl: string | null;
  bloodGroup: string | null;
}

export function openSessionDb() {
  return openDatabaseSync(DB_NAME);
}

export function initSessionStore() {
  const db = openSessionDb();
  db.execSync(`
    CREATE TABLE IF NOT EXISTS session (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      relation TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
  db.closeSync();
}

export function getStoredSession(): StoredSession | null {
  const db = openSessionDb();
  const rows = db.getAllSync<{ key: string; value: string }>(
    `SELECT key, value FROM session WHERE key IN ('accessToken','userId','userName','email','pictureUrl','bloodGroup')`
  );
  db.closeSync();
  if (rows.length === 0) return null;
  const map: Record<string, string> = {};
  for (const row of rows) map[row.key] = row.value;
  if (!map.accessToken || !map.userId) return null;
  return {
    accessToken: map.accessToken,
    userId: map.userId,
    userName: map.userName ?? "",
    email: map.email ?? null,
    pictureUrl: map.pictureUrl ?? null,
    bloodGroup: map.bloodGroup ?? null,
  };
}

export function saveSession(session: StoredSession) {
  const db = openSessionDb();
  for (const [key, value] of Object.entries(session)) {
    db.runSync(
      `INSERT INTO session (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value ?? ""]
    );
  }
  db.closeSync();
}

export function clearSession() {
  const db = openSessionDb();
  db.execSync(`DELETE FROM session`);
  db.closeSync();
}

export interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
  relation: string;
  createdAt: number;
}

export function getEmergencyContacts(): EmergencyContact[] {
  const db = openSessionDb();
  const rows = db.getAllSync<{
    id: number;
    name: string;
    phone: string;
    relation: string;
    created_at: number;
  }>(`SELECT id, name, phone, relation, created_at FROM emergency_contacts ORDER BY created_at DESC`);
  db.closeSync();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone,
    relation: r.relation,
    createdAt: r.created_at,
  }));
}

export function addEmergencyContact(contact: {
  name: string;
  phone: string;
  relation: string;
}) {
  const db = openSessionDb();
  db.runSync(
    `INSERT INTO emergency_contacts (name, phone, relation, created_at) VALUES (?, ?, ?, ?)`,
    [contact.name, contact.phone, contact.relation, Date.now()]
  );
  db.closeSync();
}

export function removeEmergencyContact(id: number) {
  const db = openSessionDb();
  db.runSync(`DELETE FROM emergency_contacts WHERE id = ?`, [id]);
  db.closeSync();
}

export function saveBloodGroup(bloodGroup: string | null) {
  const db = openSessionDb();
  db.runSync(
    `INSERT INTO session (key, value) VALUES ('bloodGroup', ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [bloodGroup ?? ""]
  );
  db.closeSync();
}
