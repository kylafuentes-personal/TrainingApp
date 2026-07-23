import { NextResponse } from "next/server";
import { getDb, type Owner } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = (body?.email ?? "").toString().trim().toLowerCase();
  const password = (body?.password ?? "").toString();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const owner = getDb().prepare("SELECT * FROM owners WHERE email = ?").get(email) as Owner | undefined;
  if (!owner || !verifyPassword(password, owner.password_hash)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  createSession(owner.id);
  return NextResponse.json({ ok: true });
}
