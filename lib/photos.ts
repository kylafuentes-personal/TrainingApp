/**
 * Photos are stored as compressed data URLs directly in the pets.photo_url
 * column. The browser resizes images before upload (see components/PhotoPicker),
 * so these stay small — no external blob storage needed, which keeps the app
 * self-contained on serverless hosts like Vercel/Turso.
 */
const MAX_DATA_URL_LENGTH = 1_500_000; // ~1.5 MB; resized uploads are far smaller

type Result = { ok: true; value: string | null } | { ok: false; error: string };

/** Validate/normalize an incoming photo value. Empty clears the photo. */
export function normalizePhoto(input: unknown): Result {
  if (input == null || input === "") return { ok: true, value: null };
  const s = String(input);
  if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(s)) {
    return { ok: false, error: "That doesn't look like an image file." };
  }
  if (s.length > MAX_DATA_URL_LENGTH) {
    return { ok: false, error: "That photo is too large — please choose a smaller image." };
  }
  return { ok: true, value: s };
}
