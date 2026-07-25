# How attribution works, and what it can't do

This is the design note for the "geo tagging so we get kickbacks from social
media companies" idea in the original brief. The short version: the tagging is
real and built, the kickbacks are not something any tag can produce. Here's the
detail, because it changes what the feature is worth building for.

## The part that does not work, and why

**No social platform pays a third-party tool because content carries its mark.**
There is no program at Meta, TikTok, YouTube, X or Snap that reads embedded
metadata, watermarks or geotags on an upload and routes a share of revenue to
the software that made the file. Creator monetisation on every one of those
platforms pays *the account that posts*, gated on that account's own follower
and watch-time thresholds, and it is paid to a person, not to a tool in the
chain.

Three things get in the way, and all three would have to change:

1. **Uploads are re-encoded.** Instagram, TikTok and X strip non-essential
   metadata chunks on ingest. A `tEXt` block or an EXIF GPS tag written at
   export is usually gone by the time the post is live.
2. **There is no inbound rail.** Even with the metadata intact, no platform
   exposes an API that says "this upload came via tool X, pay tool X." Content
   ID on YouTube is the closest analogue, and it is a rights-holder claim
   system for matching *audio and video you own*, adjudicated per claim — not a
   revenue share for tooling, and not something a watermark opts you into.
3. **Geotags are ignored for payment.** Where a platform reads location, it
   feeds discovery and place pages. It never enters a payout calculation.

So a build that assumes tag-to-payout revenue would have no revenue. The
membership fee in this app is not a bridge to that — it is the business model.

## The part that does work, and is built

Dropping the payout premise leaves something genuinely useful: **provenance and
reach data that belongs to the creator.** That is what ships here, in three
layers, on the assumption that any one of them may be the only survivor.

### 1. A printed content ID (survives everything)

Every export has `prankworks.app/c/<CODE>` burned into the pixels. Re-encoding
can't remove it, screenshots preserve it, and a human can read it off a phone
screen and type it in. `src/lib/render.ts` draws it; no plan removes it, and
Studio can only shrink it.

The code is 8 characters from a 30-symbol alphabet — no vowels, so codes can't
spell anything, and no `O`/`0` or `I`/`1` confusion when read aloud.

### 2. A signed metadata block (survives file copies, not uploads)

`src/lib/png.ts` writes standard PNG `tEXt` chunks: content ID, creator,
timestamp, template, optional coarse place, and an HMAC tag over the first
three. The tag is what separates a real export from a file someone pasted our
metadata into — `/verify` checks it and reports `signatureValid` separately
from `metadataPresent`, because their absence means very different things.

This layer is honest about its own fragility: metadata is stripped by
platforms, so its absence proves nothing, and the UI says so.

### 3. A link that counts (the analytics)

`/c/<CODE>` resolves the watermark, logs the visit with its referring origin,
and shows the creation's provenance. That's what fills the dashboard: view
counts per creation, and which platform the traffic came from.

### What the data is actually good for

- **Proof of authorship** when a joke gets reposted without credit — a
  timestamped, signed record predating the repost.
- **Reach numbers you own**, not borrowed from a platform's analytics tab,
  which is what you need in hand when you negotiate a brand deal *yourself*.
  Direct sponsorship is the realistic money here, and it is paid by brands, not
  by platforms.

## Geotagging, and the privacy call

Location is **opt-in and off by default**, and coordinates are rounded to a
~0.1° grid (roughly 11 km) in the browser *before* they are sent, then rounded
again server-side (`src/lib/geo.ts`).

This is deliberate. Everything tagged here is headed for a public post, and
precise coordinates on a meme made at home is a doxxing vector — the kind of
thing that has burned real creators. Since the coarse value serves every
legitimate use (place attribution, regional reach), there is no reason to hold
the precise one. The editor says plainly that the tag travels with the file.

## If you want to revisit the payout idea

The nearest things that actually exist, in rough order of how reachable they
are:

- **Affiliate and referral programs** — some platforms pay for signups you
  refer. That is a link on your own site, not a tag on a file.
- **Brand/sponsor deals** — the realistic path. Your own reach data is the
  input, which is why the dashboard is built the way it is.
- **YouTube Content ID** — real, but for rights holders with a catalogue, by
  application, and it matches media rather than reading watermarks.
- **C2PA / Content Credentials** — the open provenance standard this app's
  metadata layer is a simplified cousin of. Adoption is growing and it is worth
  tracking, but it is a *provenance* standard. It carries no payment rail, and
  adopting it would not create one.
