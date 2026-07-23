import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = (body?.name ?? "").toString().trim();
  const email = (body?.email ?? "").toString().trim().toLowerCase();
  const phone = (body?.phone ?? "").toString().trim();
  const password = (body?.password ?? "").toString();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const existing = await one<{ id: number }>("SELECT id FROM owners WHERE email = ?", [email]);
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }

  const result = await run(
    "INSERT INTO owners (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
    [name, email, phone || null, hashPassword(password)]
  );

  createSession(result.lastInsertRowid);
  return NextResponse.json({ ok: true });
}
