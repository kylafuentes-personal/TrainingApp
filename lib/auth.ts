import { cookies } from "next/headers";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { getDb, type Owner } from "./db";

const COOKIE_NAME = "petchip_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret(): string {
  return process.env.SESSION_SECRET || "petchip-dev-secret-change-me";
}

/** Sign a payload as `value.signature` using HMAC-SHA256. */
function sign(value: string): string {
  const sig = crypto.createHmac("sha256", secret()).update(value).digest("base64url");
  return `${value}.${sig}`;
}

/** Verify a `value.signature` token in constant time; return the value or null. */
function unsign(token: string | undefined): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx < 0) return null;
  const value = token.slice(0, idx);
  const provided = token.slice(idx + 1);
  const expected = crypto.createHmac("sha256", secret()).update(value).digest("base64url");
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return value;
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function createSession(ownerId: number) {
  cookies().set(COOKIE_NAME, sign(String(ownerId)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE_NAME);
}

export function getSessionOwnerId(): number | null {
  const value = unsign(cookies().get(COOKIE_NAME)?.value);
  if (!value) return null;
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

/** Returns the logged-in owner (without the password hash) or null. */
export function getCurrentOwner(): Omit<Owner, "password_hash"> | null {
  const id = getSessionOwnerId();
  if (!id) return null;
  const owner = getDb()
    .prepare("SELECT id, name, email, phone, created_at, updated_at FROM owners WHERE id = ?")
    .get(id) as Omit<Owner, "password_hash"> | undefined;
  return owner ?? null;
}
