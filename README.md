# PrankWorks

A membership-based web app for making prank and parody images, downloading
them, and posting them anywhere. Every export carries a content ID — printed on
the image and written into the file — so the creator can prove a joke was
theirs and see where it travelled.

## What's here

- **Studio** — three browser-side generators (fake group chat, classic meme,
  joke award certificate). Everything renders on a `<canvas>`; uploaded images
  never leave the device.
- **Metered membership** — 5 exports/month free, then Creator ($9) and Studio
  ($29). Quotas are enforced server-side at export time.
- **Attribution** — a visible watermark, a signed metadata block inside the
  PNG, and a `/c/<code>` link that logs views into the creator's dashboard.
- **Verification** — drop an exported PNG into `/verify` (or type a content ID)
  to see who made it, when, and whether the signature checks out.

Read [`docs/ATTRIBUTION.md`](docs/ATTRIBUTION.md) before changing anything in
the attribution path. It documents what the tagging can and cannot do —
including why it cannot produce payouts from social platforms.

## Running it

```bash
npm install
cp .env.example .env.local   # set APP_SECRET
npm run dev                  # http://localhost:3000
```

`npm run build && npm start` for production. No database to provision: storage
is SQLite through Node's built-in `node:sqlite` driver, and the file is created
on first run at `.data/prankworks.db`.

Billing runs in **sandbox mode** until `STRIPE_SECRET_KEY` is set — plan changes
apply instantly and no money moves, so the whole product is runnable end to end
without a payment account.

## Layout

```
src/
  app/
    api/exports/     mints a content ID, enforces the export quota
    api/verify/      reads a PNG's metadata block and checks its signature
    c/[code]/        public watermark landing page; logs attribution views
    studio/          template picker and editor
    dashboard/       creations, usage, per-creation view analytics
    actions/         server actions (auth, billing)
  components/        editor, forms, header
  lib/
    render.ts        canvas renderers + the watermark (used by preview & export)
    png.ts           PNG tEXt chunk read/write, dependency-free
    ids.ts           content codes and HMAC signing
    geo.ts           opt-in, coarsened location
    db.ts            schema and connection
    billing.ts       the one place plans are written; Stripe seam
```

## Notes for future work

- **Storage.** Every query goes through `src/lib/db.ts`. SQLite is fine for a
  single instance; moving to Postgres for horizontal scale means rewriting that
  one module.
- **Quota timing.** An export is counted when its content ID is minted, just
  before the browser encodes the file. A download that fails after that still
  consumes the export. Refunding it would need a client confirmation call.
- **Attribution views** are logged per page load on `/c/<code>`, so a refresh
  counts again. Deduplicating by visitor would need a cookie or a hashed-IP
  window, which is a privacy tradeoff worth making deliberately.
- **Moderation.** The watermark marks content as a prank, which is the main
  guard against exports being passed off as genuine screenshots. Anything that
  makes the mark optional needs a moderation story first.
