import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

/**
 * Storage is SQLite via Node's built-in `node:sqlite` driver, so the app runs
 * with zero native dependencies and no external database to provision. Every
 * query in the app funnels through this module, which keeps the swap to
 * Postgres (for real multi-instance hosting) a single-file change.
 */

// The ignore comment stops Turbopack from trying to trace this path at build
// time — it is a runtime data file, not a module dependency.
const DB_PATH = resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH ?? ".data/prankworks.db");

let instance: DatabaseSync | null = null;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id                 TEXT PRIMARY KEY,
  email              TEXT NOT NULL UNIQUE,
  password_hash      TEXT NOT NULL,
  display_name       TEXT NOT NULL,
  plan               TEXT NOT NULL DEFAULT 'free',
  plan_started_at    TEXT,
  billing_customer_id TEXT,
  created_at         TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- One row per exported piece of content. \`code\` is the public short ID that
-- gets burned into the watermark and embedded in the file's metadata.
CREATE TABLE IF NOT EXISTS creations (
  id           TEXT PRIMARY KEY,
  code         TEXT NOT NULL UNIQUE,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template     TEXT NOT NULL,
  title        TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  -- Opt-in, deliberately coarse location. Null unless the creator turned it on.
  geo_label    TEXT,
  geo_lat      REAL,
  geo_lon      REAL,
  geo_precision_km REAL
);
CREATE INDEX IF NOT EXISTS idx_creations_user ON creations(user_id, created_at DESC);

-- Attribution events: someone visited the watermark URL of a creation.
CREATE TABLE IF NOT EXISTS attribution_events (
  id          TEXT PRIMARY KEY,
  creation_id TEXT NOT NULL REFERENCES creations(id) ON DELETE CASCADE,
  occurred_at TEXT NOT NULL,
  source      TEXT NOT NULL,
  referrer    TEXT,
  country     TEXT
);
CREATE INDEX IF NOT EXISTS idx_events_creation ON attribution_events(creation_id, occurred_at DESC);

-- Metered actions, used to enforce plan quotas.
CREATE TABLE IF NOT EXISTS usage_events (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  creation_id TEXT
);
CREATE INDEX IF NOT EXISTS idx_usage_user ON usage_events(user_id, occurred_at DESC);
`;

export function db(): DatabaseSync {
  if (instance) return instance;

  mkdirSync(dirname(DB_PATH), { recursive: true });
  const handle = new DatabaseSync(DB_PATH);
  handle.exec("PRAGMA journal_mode = WAL");
  handle.exec("PRAGMA foreign_keys = ON");
  handle.exec(SCHEMA);
  instance = handle;
  return handle;
}

/** SQLite rows are null-prototype objects; this narrows them to a usable shape. */
export function rows<T>(value: unknown[]): T[] {
  return value.map((row) => ({ ...(row as object) })) as T[];
}

export function row<T>(value: unknown): T | null {
  return value ? ({ ...(value as object) } as T) : null;
}
