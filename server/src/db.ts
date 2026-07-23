import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(__dirname, "..", "data.db");

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS places (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    country TEXT NOT NULL,
    city TEXT,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    description TEXT NOT NULL,
    vibe_tags TEXT NOT NULL DEFAULT '[]',
    submitted_by TEXT NOT NULL DEFAULT 'Anonymous traveler',
    price_hint TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    caption TEXT,
    is_seed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    place_id INTEGER NOT NULL REFERENCES places(id) ON DELETE CASCADE,
    author TEXT NOT NULL DEFAULT 'Anonymous traveler',
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export interface PlaceRow {
  id: number;
  name: string;
  category: string;
  country: string;
  city: string | null;
  lat: number;
  lng: number;
  description: string;
  vibe_tags: string;
  submitted_by: string;
  price_hint: string | null;
  created_at: string;
}

export interface PhotoRow {
  id: number;
  place_id: number;
  url: string;
  caption: string | null;
  is_seed: number;
  created_at: string;
}

export interface TipRow {
  id: number;
  place_id: number;
  author: string;
  body: string;
  created_at: string;
}
