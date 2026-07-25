import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Crockford base32 minus the vowels, so generated codes can't accidentally
 * spell words and can't be confused between 0/O or 1/I when someone reads a
 * watermark off a screenshot and types it in by hand.
 */
const ALPHABET = "0123456789BCDFGHJKLMNPQRSTVWXZ";

export function newId(): string {
  return randomUUID();
}

/** Public short code used in watermarks and the /c/<code> attribution URL. */
export function newCode(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

function secret(): string {
  const value = process.env.APP_SECRET;
  if (!value) {
    // A missing secret must not silently degrade to unsigned tokens.
    if (process.env.NODE_ENV === "production") {
      throw new Error("APP_SECRET must be set in production");
    }
    return "dev-only-insecure-secret";
  }
  return value;
}

export function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function verifySignature(payload: string, signature: string): boolean {
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

/**
 * Short authenticity tag embedded in exported files. It lets us later confirm
 * that a file claiming to carry content ID X really was minted by us, rather
 * than someone pasting our metadata block into an unrelated image.
 */
export function contentTag(code: string, userId: string, createdAt: string): string {
  return sign(`${code}.${userId}.${createdAt}`).slice(0, 16);
}
