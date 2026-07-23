import { NextResponse } from "next/server";
import { one, type Owner } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = (body?.email ?? "").toString().trim().toLowerCase();
  const password = (body?.password ?? "").toString();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const owner = await one<Owner>("SELECT * FROM owners WHERE email = ?", [email]);
  if (!owner || !verifyPassword(password, owner.password_hash)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  createSession(owner.id);
  return NextResponse.json({ ok: true });
}
