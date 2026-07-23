# 🐾 PetChip

A warm, friendly web app for a pet microchip company. It helps pet parents
**register** their pet's microchip, **keep their details current**, **mark a pet
lost** in one tap so finders can reach them, and **see their pet nearby** — plus
gentle **every-6-months reminders** to confirm the info is still right.

> **An honest note about microchips:** a real pet microchip is a *passive* ID
> tag — a vet or shelter scans it up close to read a number. It can't broadcast a
> live location on its own. The "See nearby" radar in this app is a clearly
> labeled **simulated companion-tag** feature for illustration.

## What you can do

- **Register** an owner account and add pets with their microchip number.
- **Update details** anytime (editing also counts as confirming your info).
- **Mark lost / found** — marking a pet lost unlocks the public *Found a pet?*
  lookup so a finder can see your contact info. It stays private otherwise.
- **Found a pet?** — anyone can look up a chip number at `/found`.
- **See nearby** — a simulated ~10 ft proximity radar (`/pets/[id]/track`).
- **6-month reminders** — stale profiles show an in-app banner and can trigger a
  reminder email.

## Tech stack

- **Next.js 14** (App Router, TypeScript) — pages, UI, and API routes in one app
- **libSQL** (`@libsql/client`) — a local SQLite file in dev, Turso in production
- **Tailwind CSS** — the friendly, responsive look
- **bcryptjs** + a signed HTTP-only cookie for lightweight owner sessions
- **nodemailer** for optional reminder email

## Getting started

```bash
npm install
npm run dev
# open http://localhost:3000
```

### Try the demo account

A demo owner (Kyla Fuentes) and two pets (Duncan and Parker) are seeded on first run:

- **Email:** `demo@petchip.example`
- **Password:** `petchip123`

Locally, with no database env vars set, the app uses a single `petchip.db` file
created automatically in the project root (it's git-ignored). Delete it to start fresh.

## Deploying a live app (Vercel + Turso)

The data layer runs on [libSQL](https://github.com/tursodatabase/libsql): a local
file in development, and **Turso** (SQLite in the cloud) in production. That combo
deploys cleanly to Vercel's serverless runtime, which a local SQLite file cannot.

1. **Create the database** with the [Turso CLI](https://docs.turso.tech):
   ```bash
   turso db create petchip
   turso db show petchip            # copy the "URL" (libsql://…)
   turso db tokens create petchip   # copy the auth token
   ```
2. **Import this repo into Vercel** (New Project → pick the repo).
3. **Add environment variables** in Vercel → Settings → Environment Variables:
   - `TURSO_DATABASE_URL` = the libsql:// URL
   - `TURSO_AUTH_TOKEN` = the token
   - `SESSION_SECRET` = a long random string
   - `CRON_SECRET` = a long random string (locks down the scheduled reminder run)
   - *(optional)* the `SMTP_*` vars to send real reminder emails
4. **Deploy.** Tables + the demo seed are created automatically on first request.
   The scheduled reminder job is already declared in `vercel.json` (daily).

That's it — you'll get a live `https://<your-project>.vercel.app` URL with working
accounts, saved data, and reminders.

## The 6-month reminder system

Each pet has a `last_confirmed_at` timestamp, set on registration and refreshed
whenever you edit the pet or click **Confirm info is current**. A pet is
considered *stale* after **182 days** (`lib/reminders.ts`).

- The **dashboard** and **pet page** show an in-app reminder banner for stale pets.
- `POST /api/reminders/run` scans for stale pets and sends a reminder for each.
  - If SMTP is configured (see below) it sends a real email.
  - If not, it cleanly logs what it *would* send — so the app works out of the box.

Trigger a scan manually against a running server:

```bash
npm run reminders          # POSTs to http://localhost:3000/api/reminders/run
```

On Vercel this runs automatically once a day via `vercel.json` (Vercel Cron issues
a `GET` with `Authorization: Bearer <CRON_SECRET>`). To run it elsewhere, hit the
same endpoint on a schedule and protect it by setting `REMINDERS_TOKEN` and sending
header `x-reminders-token: <value>`.

### Sending real reminder emails (optional)

Copy `.env.example` to `.env.local` and fill in your SMTP settings:

```
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USER=your-user
SMTP_PASS=your-pass
SMTP_FROM="PetChip <hello@yourdomain.com>"
```

Leave them blank and everything still works — email is simply skipped.

### Dev helper: preview the reminder without waiting 6 months

While running in development you can back-date a pet so the reminder shows up:

```bash
# log in first in the browser, then (as that owner):
curl -X POST "http://localhost:3000/api/dev/age-pet/1?days=200" --cookie "<your session cookie>"
```

This route is disabled in production.

## Project structure

```
app/
  page.tsx                     Friendly landing page
  found/page.tsx               Public "Found a pet?" chip lookup
  login/, register/            Owner auth
  dashboard/                   Owner's pets + reminder banner
  pets/new/                    Register a pet
  pets/[id]/                   View / edit / mark-lost / confirm
  pets/[id]/track/             Simulated proximity radar
  api/                         auth, pets CRUD, status, confirm, found, reminders
lib/
  db.ts                        SQLite bootstrap, schema, seed, types
  auth.ts                      session cookie + bcrypt helpers
  reminders.ts                 isStale + email delivery
components/                    Nav, PetCard, ReminderBanner, ProximityRadar, …
scripts/run-reminders.mjs      CLI to trigger a reminder scan
```

## Scope of this version

This is a runnable prototype. Intentionally out of scope for now: real payments,
actual RFID/hardware integration, production auth hardening (email verification,
rate limiting), and a deployed email schedule (documented above, not wired to a
live cron here).
