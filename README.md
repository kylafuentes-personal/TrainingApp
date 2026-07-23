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
- Filter by category: Places to Stay, Local Eats, Hidden Gems, Experiences, View Points
- Place detail panel with a photo gallery, vibe tags, price hint, and community tips
- "Add a place" form so travelers can submit their own niche spots with real uploaded photos
- Seeded with 15 example niche places/stays around the world to start

## Getting started

Requires Node.js 18+.

### Quick start (one command)

From the repository root:

```bash
npm run setup   # installs root, server, and client deps, then seeds the DB
npm run dev     # starts BOTH the API (:4000) and the web app (:5173) together
```

Then open **http://localhost:5173**. The Vite dev server proxies `/api` and
`/uploads` to the backend, so you only need the one URL. Press `Ctrl+C` once to
stop both.

Handy root scripts:

| Command             | What it does                                  |
|---------------------|-----------------------------------------------|
| `npm run setup`     | Install all deps + seed the example places    |
| `npm run dev`       | Run server + client together (color-labelled) |
| `npm run seed`      | Re-seed / reset the database                  |
| `npm run dev:server`| Run just the API                              |
| `npm run dev:client`| Run just the web app                          |

### Manual (two terminals)

If you prefer to run them separately:

```bash
# terminal 1 — backend
cd server && npm install && npm run seed && npm run dev   # http://localhost:4000

# terminal 2 — frontend
cd client && npm install && npm run dev                   # http://localhost:5173
```

## Deploy to a live URL (Render)

The app is set up to deploy as a **single web service** — the Express server serves
both the API and the built React app, so it's one URL with no separate frontend host.
A [`render.yaml`](./render.yaml) blueprint is included, so no terminal or CLI is needed.

1. Push this repo to GitHub (it already is if you're reading this there).
2. Create a free account at [render.com](https://render.com) and click **New → Blueprint**.
3. Connect your GitHub and pick this repository. Render reads `render.yaml` and
   proposes a web service named **off-the-map** — click **Apply**.
4. Wait for the first build (~5–10 min). When it's live, Render gives you a URL like
   `https://off-the-map.onrender.com`. That's your app.

**How it builds:** `npm run render-build` installs deps and builds the client;
`npm run render-start` runs the server, which serves the client and API together on
Render's `PORT`. The database auto-seeds the 15 example places on first boot.

**Free-tier notes:**
- The service **sleeps after ~15 min idle** and takes ~30s to wake on the next visit.
- The disk is **ephemeral**: the seed places always reappear (auto-seed on boot), but
  **photos and places that visitors add are reset on each redeploy/restart**. To make
  user submissions persistent, upgrade to a paid instance with a disk, or move uploads
  to object storage (S3 / Cloudflare R2) — see the Notes section.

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
