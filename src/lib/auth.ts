import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db, row } from "@/lib/db";
import { newId } from "@/lib/ids";
import type { PlanId } from "@/lib/plans";

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

export const SESSION_COOKIE = "pw_session";
const SESSION_DAYS = 30;

export type User = {
  id: string;
  email: string;
  display_name: string;
  plan: PlanId;
  plan_started_at: string | null;
  billing_customer_id: string | null;
  created_at: string;
};

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${derived.toString("base64")}`;
}

async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const derived = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(expected, derived);
}

/** Sessions are stored hashed, so a leaked database can't be used to log in. */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export type AuthResult = { ok: true; user: User; token: string } | { ok: false; error: string };

export async function registerUser(
  email: string,
  password: string,
  displayName: string,
): Promise<AuthResult> {
  const cleanEmail = normaliseEmail(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
    return { ok: false, error: "That doesn't look like an email address." };
  }
  if (password.length < 8) {
    return { ok: false, error: "Password needs to be at least 8 characters." };
  }

  const existing = db().prepare("SELECT id FROM users WHERE email = ?").get(cleanEmail);
  if (existing) {
    return { ok: false, error: "An account with that email already exists." };
  }

  const id = newId();
  const now = new Date().toISOString();
  const handle = displayName.trim() || cleanEmail.split("@")[0];

  db()
    .prepare(
      `INSERT INTO users (id, email, password_hash, display_name, plan, created_at)
       VALUES (?, ?, ?, ?, 'free', ?)`,
    )
    .run(id, cleanEmail, await hashPassword(password), handle, now);

  const user = getUserById(id);
  if (!user) return { ok: false, error: "Could not create the account." };
  return { ok: true, user, token: await createSession(id) };
}

export async function authenticate(email: string, password: string): Promise<AuthResult> {
  const record = row<{ id: string; password_hash: string }>(
    db().prepare("SELECT id, password_hash FROM users WHERE email = ?").get(normaliseEmail(email)),
  );
  // Same message either way, so this can't be used to enumerate accounts.
  const rejection = { ok: false, error: "Email or password is incorrect." } as const;
  if (!record) return rejection;
  if (!(await passwordMatches(password, record.password_hash))) return rejection;

  const user = getUserById(record.id);
  if (!user) return rejection;
  return { ok: true, user, token: await createSession(user.id) };
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  db()
    .prepare(
      "INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
    )
    .run(hashToken(token), userId, now.toISOString(), expires.toISOString());
  return token;
}

export function destroySession(token: string): void {
  db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export function getUserById(id: string): User | null {
  return row<User>(
    db()
      .prepare(
        `SELECT id, email, display_name, plan, plan_started_at, billing_customer_id, created_at
         FROM users WHERE id = ?`,
      )
      .get(id),
  );
}

/** Resolves the signed-in user from the request cookie, or null when signed out. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = row<{ user_id: string; expires_at: string }>(
    db().prepare("SELECT user_id, expires_at FROM sessions WHERE token_hash = ?").get(hashToken(token)),
  );
  if (!session) return null;

  if (new Date(session.expires_at) < new Date()) {
    db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
    return null;
  }
  return getUserById(session.user_id);
}

export function sessionCookieOptions(maxAgeSeconds = SESSION_DAYS * 86_400) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
