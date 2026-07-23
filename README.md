# Off the Map

A travel discovery app for niche, off-the-beaten-path places — hidden gems, off-beat
places to stay, local eats, viewpoints, and experiences that don't show up in
mainstream travel guides. Browse an interactive 3D globe, click a pin (or search)
to see real traveler-submitted photos and tips, and add your own finds.

## Stack

- **client/** — React + TypeScript (Vite), [globe.gl](https://github.com/vasturiano/globe.gl) for the interactive 3D globe
- **server/** — Express + TypeScript API backed by SQLite (`better-sqlite3`), with `multer` handling real photo uploads to `server/uploads/`

## Features

- Interactive 3D globe with a pin per place, color-coded by category
- Search by name, country, city, description, or vibe tag
- Filter by category: Hidden Gem, Off-beat Stay, Local Eat, Viewpoint, Experience
- Place detail panel with a photo gallery, vibe tags, price hint, and community tips
- "Add a place" form so travelers can submit their own niche spots with real uploaded photos
- Seeded with 15 example niche places/stays around the world to start

## Getting started

Requires Node.js 18+.

### 1. Backend

```bash
cd server
npm install
npm run seed   # populates SQLite with example places (data.db)
npm run dev    # starts the API on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev    # starts the app on http://localhost:5173
```

Open http://localhost:5173 — the Vite dev server proxies `/api` and `/uploads`
requests to the backend on port 4000.

## Project structure

```
server/
  src/
    db.ts        SQLite schema (places, photos, tips)
    seed.ts       example seed data
    index.ts      Express API (places, photo upload, tips)
  uploads/         uploaded photos are served from /uploads/<file>

client/
  src/
    api.ts               fetch helpers for the backend
    types.ts             shared types + category metadata
    App.tsx              app shell: search, filters, layout
    components/
      GlobeView.tsx        the 3D globe (globe.gl)
      SearchBar.tsx
      CategoryFilter.tsx
      PlaceDetail.tsx      photo gallery + tips panel
      AddPlaceForm.tsx     submit a new place with photos
```

## API

| Method | Route                    | Description                              |
|--------|---------------------------|-------------------------------------------|
| GET    | `/api/places`             | List places (`?category=`, `?q=` filters) |
| GET    | `/api/places/:id`         | Get one place                             |
| POST   | `/api/places`              | Create a place (`multipart/form-data`, up to 6 `photos`) |
| POST   | `/api/places/:id/tips`     | Add a traveler tip                        |
| GET    | `/api/categories`          | List valid category slugs                 |

## Notes

- The seed data's photo URLs point to `picsum.photos` as realistic-looking
  stand-ins — swap these out or let real submissions replace them. Any photo a
  user uploads through "Add a place" is stored locally in `server/uploads/`
  and served directly, so it works fully offline once uploaded.
- Data lives in `server/data.db` (SQLite) and is gitignored — delete it and
  re-run `npm run seed` to reset to the example dataset.
- There's no authentication; this is a community-style MVP where anyone can
  submit a place, add photos, and leave tips.
