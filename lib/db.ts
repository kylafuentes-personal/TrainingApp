import Database from "better-sqlite3";
import path from "node:path";
import bcrypt from "bcryptjs";

/**
 * A single shared SQLite connection. In development Next.js re-evaluates modules
 * on hot reload, so we cache the connection on globalThis to avoid opening the
 * database file many times.
 */
const globalForDb = globalThis as unknown as { petchipDb?: Database.Database };

function createDb(): Database.Database {
  const file = process.env.PETCHIP_DB_PATH || path.join(process.cwd(), "petchip.db");
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  seed(db);
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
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
function seed(db: Database.Database) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM owners").get() as { c: number };
  if (count.c > 0) return;

  const hash = bcrypt.hashSync("petchip123", 10);
  const owner = db
    .prepare(
      "INSERT INTO owners (name, email, phone, password_hash) VALUES (?, ?, ?, ?)"
    )
    .run("Kyla Fuentes", "demo@petchip.example", "+1 (555) 018-2245", hash);

  const insertPet = db.prepare(
    `INSERT INTO pets (owner_id, name, species, breed, color, birthdate, microchip_id, notes, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertPet.run(
    owner.lastInsertRowid,
    "Duncan",
    "Dog",
    "Goldendoodle",
    "Apricot",
    "2021-04-12",
    "985-1120-0043-7781",
    "Loves tennis balls. Slightly afraid of vacuum cleaners.",
    "safe"
  );
  insertPet.run(
    owner.lastInsertRowid,
    "Parker",
    "Dog",
    "Goldendoodle",
    "Cream",
    "2022-08-03",
    "985-1120-0055-2210",
    "Best buddies with Duncan. Comes running for cheese.",
    "safe"
  );
}

export function getDb(): Database.Database {
  if (!globalForDb.petchipDb) {
    globalForDb.petchipDb = createDb();
  }
  return globalForDb.petchipDb;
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
