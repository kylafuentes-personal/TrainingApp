import { createClient, type Client } from "@libsql/client";
import bcrypt from "bcryptjs";

/**
 * Database access, backed by libSQL (Turso in production, a local file in dev).
 *
 * - In production, set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (from `turso db show`).
 * - Locally, with neither set, it uses a plain `file:petchip.db` — zero setup.
 *
 * The client is async, so callers use the `one` / `all` / `run` helpers below
 * (all return promises). Schema + demo seed run once on first access.
 */
const globalForDb = globalThis as unknown as {
  petchipClient?: Client;
  petchipReady?: Promise<void>;
};

function rawClient(): Client {
  if (!globalForDb.petchipClient) {
    const url = process.env.TURSO_DATABASE_URL || "file:petchip.db";
    globalForDb.petchipClient = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
      intMode: "number",
    });
  }
  return globalForDb.petchipClient;
}

/** Returns a ready-to-use client, running migrations + seed exactly once. */
export async function getDb(): Promise<Client> {
  const client = rawClient();
  if (!globalForDb.petchipReady) {
    globalForDb.petchipReady = init(client);
  }
  await globalForDb.petchipReady;
  return client;
}

async function init(client: Client) {
  await migrate(client);
  await seed(client);
}

async function migrate(client: Client) {
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS owners (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      phone         TEXT,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pets (
      id                INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id          INTEGER NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
      name              TEXT NOT NULL,
      species           TEXT NOT NULL DEFAULT 'Dog',
      breed             TEXT,
      color             TEXT,
      birthdate         TEXT,
      photo_url         TEXT,
      microchip_id      TEXT NOT NULL UNIQUE,
      notes             TEXT,
      status            TEXT NOT NULL DEFAULT 'safe',
      last_confirmed_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at        TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pets_owner ON pets(owner_id);
    CREATE INDEX IF NOT EXISTS idx_pets_chip ON pets(microchip_id);
  `);
}

/** Seed one friendly demo account so the app is explorable on first run. */
async function seed(client: Client) {
  const existing = await client.execute("SELECT COUNT(*) AS c FROM owners");
  if ((existing.rows[0] as unknown as { c: number }).c > 0) return;

  try {
    const hash = bcrypt.hashSync("petchip123", 10);
    const owner = await client.execute({
      sql: "INSERT INTO owners (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
      args: ["Kyla Fuentes", "demo@petchip.example", "+1 (555) 018-2245", hash],
    });
    const ownerId = Number(owner.lastInsertRowid);

    await client.batch(
      [
        {
          sql: `INSERT INTO pets (owner_id, name, species, breed, color, birthdate, microchip_id, notes, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [ownerId, "Duncan", "Dog", "Goldendoodle", "Apricot", "2021-04-12", "985-1120-0043-7781", "Loves tennis balls. Slightly afraid of vacuum cleaners.", "safe"],
        },
        {
          sql: `INSERT INTO pets (owner_id, name, species, breed, color, birthdate, microchip_id, notes, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [ownerId, "Parker", "Dog", "Goldendoodle", "Cream", "2022-08-03", "985-1120-0055-2210", "Best buddies with Duncan. Comes running for cheese.", "safe"],
        },
      ],
      "write"
    );
  } catch (err) {
    // A concurrent cold-start may have seeded first (UNIQUE conflict) — that's fine.
    console.warn("[db] seed skipped:", (err as Error).message);
  }
}

// ---- Query helpers (thin async wrappers over client.execute) ----

/** Returns the first row typed as T, or null. */
export async function one<T>(sql: string, args: (string | number | null)[] = []): Promise<T | null> {
  const db = await getDb();
  const rs = await db.execute({ sql, args });
  return (rs.rows[0] as unknown as T) ?? null;
}

/** Returns all rows typed as T. */
export async function all<T>(sql: string, args: (string | number | null)[] = []): Promise<T[]> {
  const db = await getDb();
  const rs = await db.execute({ sql, args });
  return rs.rows as unknown as T[];
}

/** Runs a write; returns the new row id and how many rows changed. */
export async function run(
  sql: string,
  args: (string | number | null)[] = []
): Promise<{ lastInsertRowid: number; rowsAffected: number }> {
  const db = await getDb();
  const rs = await db.execute({ sql, args });
  return {
    lastInsertRowid: rs.lastInsertRowid != null ? Number(rs.lastInsertRowid) : 0,
    rowsAffected: rs.rowsAffected,
  };
}

// ---- Types ----
export type Owner = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  created_at: string;
  updated_at: string;
};

export type PetStatus = "safe" | "lost";

export type Pet = {
  id: number;
  owner_id: number;
  name: string;
  species: string;
  breed: string | null;
  color: string | null;
  birthdate: string | null;
  photo_url: string | null;
  microchip_id: string;
  notes: string | null;
  status: PetStatus;
  last_confirmed_at: string;
  created_at: string;
  updated_at: string;
};
