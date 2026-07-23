import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";

/** Toggle a pet between "safe" and "lost". Marking lost powers the public /found lookup. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const status = (body?.status ?? "").toString();
  if (status !== "lost" && status !== "safe") {
    return NextResponse.json({ error: "Status must be 'lost' or 'safe'." }, { status: 400 });
  }

  const petId = Number(params.id);
  const result = getDb()
    .prepare("UPDATE pets SET status=?, updated_at=datetime('now') WHERE id=? AND owner_id=?")
    .run(status, petId, ownerId);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Pet not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, status });
}
