import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import multer from "multer";
import { db, PlaceRow, PhotoRow, TipRow } from "./db";
import { seedIfEmpty } from "./seed";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const IS_PROD = process.env.NODE_ENV === "production";
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const CLIENT_DIST = path.join(__dirname, "..", "..", "client", "dist");

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Ensure the example places exist on a fresh database (important on hosts with
// an ephemeral disk, where the DB is recreated on each deploy).
const seeded = seedIfEmpty();
if (seeded > 0) console.log(`Seeded ${seeded} example places on empty database.`);

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOADS_DIR));

const ALLOWED_CATEGORIES = ["hidden-gem", "off-beat-stay", "local-eat", "viewpoint", "experience"];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only image uploads are allowed"));
  },
});

function serializePlace(place: PlaceRow, photos: PhotoRow[], tips: TipRow[]) {
  return {
    id: place.id,
    name: place.name,
    category: place.category,
    country: place.country,
    city: place.city,
    lat: place.lat,
    lng: place.lng,
    description: place.description,
    vibeTags: JSON.parse(place.vibe_tags) as string[],
    submittedBy: place.submitted_by,
    priceHint: place.price_hint,
    createdAt: place.created_at,
    photos: photos.map((ph) => ({ id: ph.id, url: ph.url, caption: ph.caption, isSeed: !!ph.is_seed })),
    tips: tips.map((t) => ({ id: t.id, author: t.author, body: t.body, createdAt: t.created_at })),
  };
}

const getPhotosForPlace = db.prepare<[number], PhotoRow>(
  "SELECT * FROM photos WHERE place_id = ? ORDER BY created_at ASC"
);
const getTipsForPlace = db.prepare<[number], TipRow>(
  "SELECT * FROM tips WHERE place_id = ? ORDER BY created_at DESC"
);

app.get("/api/places", (req, res) => {
  const { category, q } = req.query as { category?: string; q?: string };
  let rows: PlaceRow[];

  if (category && category !== "all") {
    rows = db
      .prepare<[string], PlaceRow>("SELECT * FROM places WHERE category = ? ORDER BY created_at DESC")
      .all(category);
  } else {
    rows = db.prepare<[], PlaceRow>("SELECT * FROM places ORDER BY created_at DESC").all();
  }

  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(needle) ||
        r.country.toLowerCase().includes(needle) ||
        (r.city ?? "").toLowerCase().includes(needle) ||
        r.description.toLowerCase().includes(needle) ||
        JSON.parse(r.vibe_tags).some((t: string) => t.toLowerCase().includes(needle))
    );
  }

  const result = rows.map((p) => serializePlace(p, getPhotosForPlace.all(p.id), getTipsForPlace.all(p.id)));
  res.json(result);
});

app.get("/api/places/:id", (req, res) => {
  const id = Number(req.params.id);
  const place = db.prepare<[number], PlaceRow>("SELECT * FROM places WHERE id = ?").get(id);
  if (!place) return res.status(404).json({ error: "Place not found" });
  res.json(serializePlace(place, getPhotosForPlace.all(id), getTipsForPlace.all(id)));
});

app.post("/api/places", upload.array("photos", 6), (req, res) => {
  const body = req.body as Record<string, string>;
  const { name, category, country, description } = body;
  const lat = Number(body.lat);
  const lng = Number(body.lng);

  if (!name || !category || !country || !description || Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: "name, category, country, description, lat, and lng are required" });
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: `category must be one of ${ALLOWED_CATEGORIES.join(", ")}` });
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ error: "lat/lng out of range" });
  }

  const vibeTags = (body.vibeTags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);

  const info = db
    .prepare(
      `INSERT INTO places (name, category, country, city, lat, lng, description, vibe_tags, submitted_by, price_hint)
       VALUES (@name, @category, @country, @city, @lat, @lng, @description, @vibeTags, @submittedBy, @priceHint)`
    )
    .run({
      name,
      category,
      country,
      city: body.city || null,
      lat,
      lng,
      description,
      vibeTags: JSON.stringify(vibeTags),
      submittedBy: body.submittedBy?.trim() || "Anonymous traveler",
      priceHint: body.priceHint || null,
    });

  const placeId = info.lastInsertRowid as number;

  const files = req.files as Express.Multer.File[] | undefined;
  if (files && files.length) {
    const insertPhoto = db.prepare("INSERT INTO photos (place_id, url, caption, is_seed) VALUES (?, ?, ?, 0)");
    for (const file of files) {
      insertPhoto.run(placeId, `/uploads/${file.filename}`, null);
    }
  }

  const place = db.prepare<[number], PlaceRow>("SELECT * FROM places WHERE id = ?").get(placeId)!;
  res.status(201).json(serializePlace(place, getPhotosForPlace.all(placeId), getTipsForPlace.all(placeId)));
});

app.post("/api/places/:id/tips", (req, res) => {
  const placeId = Number(req.params.id);
  const place = db.prepare<[number], PlaceRow>("SELECT * FROM places WHERE id = ?").get(placeId);
  if (!place) return res.status(404).json({ error: "Place not found" });

  const { body, author } = req.body as { body?: string; author?: string };
  if (!body || !body.trim()) return res.status(400).json({ error: "Tip body is required" });

  const info = db
    .prepare("INSERT INTO tips (place_id, author, body) VALUES (?, ?, ?)")
    .run(placeId, author?.trim() || "Anonymous traveler", body.trim());

  const tip = db.prepare<[number], TipRow>("SELECT * FROM tips WHERE id = ?").get(info.lastInsertRowid as number);
  res.status(201).json(tip);
});

app.get("/api/categories", (_req, res) => {
  res.json(ALLOWED_CATEGORIES);
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// In production, serve the built React app from the same origin so the whole
// thing runs as one service on one URL. Any non-API route falls back to
// index.html so the single-page app can render.
if (IS_PROD && fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Off the Map server listening on port ${PORT}`);
});
